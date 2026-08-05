"""Jobs application service — use cases and business rules."""

import uuid
from datetime import UTC, datetime
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from sori.api.auth import AuthContext
from sori.domain.jobs.enums import AuditEventType, JobStatus, TeamRole
from sori.domain.jobs.status_machine import TERMINAL_STATUSES, validate_transition
from sori.infrastructure.persistence.models.company import Company
from sori.infrastructure.persistence.models.job import (
    Job,
    JobAuditLog,
    JobDocument,
    JobInternalComment,
    JobNote,
    JobRequirement,
    JobStatusHistory,
    JobTeamMember,
)
from sori.infrastructure.persistence.models.service_agreement import ServiceAgreement
from sori.schemas.jobs import (
    AgreementOption,
    AssignTeamRequest,
    CancelJobRequest,
    CompanyOption,
    InternalCommentCreateRequest,
    JobCreateRequest,
    JobDetailResponse,
    JobListItem,
    JobListResponse,
    JobUpdateRequest,
    NoteCreateRequest,
    RequirementSchema,
    RequirementsReplaceRequest,
    StatusChangeRequest,
    TeamMemberSchema,
    TimelineResponse,
)

STATUS_TIMESTAMP_MAP = {
    JobStatus.APPROVED: "approved_at",
    JobStatus.OPEN: "opened_at",
    JobStatus.PUBLISHED: "published_at",
    JobStatus.RECRUITING: "recruiting_at",
    JobStatus.INTERVIEW: "first_interview_at",
    JobStatus.OFFER: "offer_at",
    JobStatus.FILLED: "filled_at",
    JobStatus.GUARANTEED: "guaranteed_at",
    JobStatus.CLOSED: "closed_at",
    JobStatus.CANCELLED: "cancelled_at",
}


class JobService:
    def __init__(self, db: Session, auth: AuthContext) -> None:
        self.db = db
        self.auth = auth

    def _audit(
        self,
        job_id: uuid.UUID,
        event_type: AuditEventType,
        metadata: dict | None = None,
    ) -> None:
        self.db.add(
            JobAuditLog(
                tenant_id=self.auth.tenant_id,
                job_id=job_id,
                event_type=event_type.value,
                actor_id=self.auth.user_id,
                metadata_json=metadata,
            )
        )

    def _next_reference_code(self) -> str:
        year = datetime.now(UTC).year
        prefix = f"JOB-{year}-"
        stmt = (
            select(func.count())
            .select_from(Job)
            .where(Job.tenant_id == self.auth.tenant_id, Job.reference_code.like(f"{prefix}%"))
        )
        count = self.db.scalar(stmt) or 0
        return f"{prefix}{count + 1:04d}"

    def _compute_estimated_fee(
        self,
        fee_type: str,
        fee_percentage: Decimal | None,
        flat_fee_amount: Decimal | None,
        salary_max: Decimal,
    ) -> Decimal | None:
        if fee_type == "flat" and flat_fee_amount is not None:
            return flat_fee_amount
        if fee_percentage is not None:
            return (salary_max * fee_percentage / Decimal("100")).quantize(Decimal("0.01"))
        return None

    def _apply_agreement_fees(self, job: Job, agreement: ServiceAgreement) -> None:
        job.fee_type = agreement.fee_type
        job.fee_percentage = agreement.fee_percentage
        job.flat_fee_amount = agreement.flat_fee_amount
        job.guarantee_days = agreement.guarantee_days
        job.estimated_fee = self._compute_estimated_fee(
            agreement.fee_type,
            agreement.fee_percentage,
            agreement.flat_fee_amount,
            job.salary_max,
        )

    def _job_query_base(self):
        return (
            select(Job)
            .where(Job.tenant_id == self.auth.tenant_id, Job.deleted_at.is_(None))
            .options(
                selectinload(Job.requirements),
                selectinload(Job.team_members),
                selectinload(Job.documents),
                selectinload(Job.notes),
                selectinload(Job.internal_comments),
            )
        )

    def _can_read_job(self, job: Job) -> bool:
        if self.auth.has_permission("job:read_all"):
            return True
        if job.primary_recruiter_id == self.auth.user_id:
            return True
        if job.created_by == self.auth.user_id:
            return True
        return any(m.user_id == self.auth.user_id for m in job.team_members)

    def _get_job_or_404(self, job_id: uuid.UUID) -> Job:
        job = self.db.scalar(self._job_query_base().where(Job.id == job_id))
        if not job:
            raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Job not found")
        if not self._can_read_job(job):
            raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Access denied")
        return job

    def _company_name(self, company_id: uuid.UUID) -> str | None:
        company = self.db.get(Company, company_id)
        return company.name if company else None

    def _to_list_item(self, job: Job) -> JobListItem:
        company = self.db.get(Company, job.company_id)
        name = company.name if company else None
        if job.is_confidential and not self.auth.has_permission("job:read_all"):
            name = "Confidential Client"
        return JobListItem(
            id=job.id,
            reference_code=job.reference_code,
            title=job.title,
            company_id=job.company_id,
            company_name=name,
            status=job.status,
            priority=job.priority,
            job_type=job.job_type,
            primary_recruiter_id=job.primary_recruiter_id,
            candidate_count=job.candidate_count,
            estimated_fee=job.estimated_fee,
            opened_at=job.opened_at,
            updated_at=job.updated_at,
            is_confidential=job.is_confidential,
            pending_approval=job.pending_approval,
        )

    def _to_detail(self, job: Job) -> JobDetailResponse:
        company = self.db.get(Company, job.company_id)
        agreement = self.db.get(ServiceAgreement, job.service_agreement_id)
        company_name = company.name if company else None
        if job.is_confidential and not self.auth.has_permission("job:read_all"):
            company_name = "Confidential Client"

        return JobDetailResponse(
            id=job.id,
            tenant_id=job.tenant_id,
            reference_code=job.reference_code,
            title=job.title,
            company_id=job.company_id,
            company_name=company_name,
            service_agreement_id=job.service_agreement_id,
            service_agreement_name=agreement.name if agreement else None,
            status=job.status,
            job_type=job.job_type,
            seniority_level=job.seniority_level,
            employment_type=job.employment_type,
            department=job.department,
            location_type=job.location_type,
            location_city=job.location_city,
            location_country=job.location_country,
            salary_min=job.salary_min,
            salary_max=job.salary_max,
            salary_currency=job.salary_currency,
            salary_period=job.salary_period,
            headcount=job.headcount,
            priority=job.priority,
            is_confidential=job.is_confidential,
            description=job.description,
            internal_notes=job.internal_notes,
            target_start_date=job.target_start_date,
            fee_type=job.fee_type,
            fee_percentage=job.fee_percentage,
            flat_fee_amount=job.flat_fee_amount,
            guarantee_days=job.guarantee_days,
            estimated_fee=job.estimated_fee,
            primary_recruiter_id=job.primary_recruiter_id,
            senior_recruiter_id=job.senior_recruiter_id,
            psychologist_required=job.psychologist_required,
            presentation_target=job.presentation_target,
            pending_approval=job.pending_approval,
            cancellation_reason=job.cancellation_reason,
            cancellation_notes=job.cancellation_notes,
            sla_target_days=job.sla_target_days,
            candidate_count=job.candidate_count,
            tags=job.tags,
            created_by=job.created_by,
            created_at=job.created_at,
            updated_at=job.updated_at,
            draft_at=job.draft_at,
            approved_at=job.approved_at,
            opened_at=job.opened_at,
            published_at=job.published_at,
            recruiting_at=job.recruiting_at,
            first_interview_at=job.first_interview_at,
            offer_at=job.offer_at,
            filled_at=job.filled_at,
            guaranteed_at=job.guaranteed_at,
            closed_at=job.closed_at,
            cancelled_at=job.cancelled_at,
            requirements=[
                RequirementSchema(
                    id=r.id,
                    requirement_type=r.requirement_type,
                    requirement_value=r.requirement_value,
                    is_required=r.is_required,
                    weight=r.weight,
                    sort_order=r.sort_order,
                )
                for r in sorted(job.requirements, key=lambda x: x.sort_order)
            ],
            team_members=[TeamMemberSchema(user_id=m.user_id, role=m.role) for m in job.team_members],
            documents=job.documents,
            notes=job.notes,
            internal_comments=job.internal_comments,
        )

    def list_jobs(
        self,
        *,
        page: int = 1,
        page_size: int = 20,
        q: str | None = None,
        status_filter: list[str] | None = None,
        priority: list[str] | None = None,
        job_type: list[str] | None = None,
        company_id: uuid.UUID | None = None,
        assignee_me: bool = False,
        pending_approval: bool | None = None,
        archived: bool = False,
        sort_by: str = "updated_at",
        sort_dir: str = "desc",
    ) -> JobListResponse:
        self.auth.require_permission("job:read")

        stmt = select(Job).where(Job.tenant_id == self.auth.tenant_id, Job.deleted_at.is_(None))

        if not self.auth.has_permission("job:read_all"):
            stmt = stmt.where(
                or_(
                    Job.primary_recruiter_id == self.auth.user_id,
                    Job.created_by == self.auth.user_id,
                    Job.id.in_(
                        select(JobTeamMember.job_id).where(
                            JobTeamMember.user_id == self.auth.user_id
                        )
                    ),
                )
            )

        if archived:
            stmt = stmt.where(Job.status.in_(["filled", "guaranteed", "closed", "cancelled"]))
        elif status_filter:
            stmt = stmt.where(Job.status.in_(status_filter))

        if q and len(q) >= 2:
            pattern = f"%{q}%"
            stmt = stmt.where(
                or_(Job.title.ilike(pattern), Job.reference_code.ilike(pattern))
            )

        if priority:
            stmt = stmt.where(Job.priority.in_(priority))
        if job_type:
            stmt = stmt.where(Job.job_type.in_(job_type))
        if company_id:
            stmt = stmt.where(Job.company_id == company_id)
        if assignee_me:
            stmt = stmt.where(
                or_(
                    Job.primary_recruiter_id == self.auth.user_id,
                    Job.id.in_(
                        select(JobTeamMember.job_id).where(
                            JobTeamMember.user_id == self.auth.user_id
                        )
                    ),
                )
            )
        if pending_approval is not None:
            stmt = stmt.where(Job.pending_approval == pending_approval)

        total = self.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0

        sort_col = getattr(Job, sort_by, Job.updated_at)
        stmt = stmt.order_by(sort_col.desc() if sort_dir == "desc" else sort_col.asc())
        stmt = stmt.offset((page - 1) * page_size).limit(page_size)

        jobs = self.db.scalars(stmt).all()
        pages = max(1, (total + page_size - 1) // page_size)

        return JobListResponse(
            items=[self._to_list_item(j) for j in jobs],
            total=total,
            page=page,
            page_size=page_size,
            pages=pages,
        )

    def create_job(self, data: JobCreateRequest) -> JobDetailResponse:
        self.auth.require_permission("job:create")

        company = self.db.get(Company, data.company_id)
        if not company or company.tenant_id != self.auth.tenant_id:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Invalid company")

        agreement = self.db.get(ServiceAgreement, data.service_agreement_id)
        if (
            not agreement
            or agreement.tenant_id != self.auth.tenant_id
            or agreement.company_id != data.company_id
            or agreement.status != "active"
        ):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Invalid service agreement")

        now = datetime.now(UTC)
        job = Job(
            tenant_id=self.auth.tenant_id,
            reference_code=self._next_reference_code(),
            title=data.title,
            company_id=data.company_id,
            service_agreement_id=data.service_agreement_id,
            status=JobStatus.DRAFT,
            job_type=data.job_type,
            seniority_level=data.seniority_level,
            employment_type=data.employment_type,
            department=data.department,
            location_type=data.location_type,
            location_city=data.location_city,
            location_country=data.location_country,
            salary_min=data.salary_min,
            salary_max=data.salary_max,
            salary_currency=data.salary_currency,
            salary_period=data.salary_period,
            headcount=data.headcount,
            priority=data.priority,
            is_confidential=data.is_confidential,
            description=data.description,
            internal_notes=data.internal_notes,
            target_start_date=data.target_start_date,
            primary_recruiter_id=data.primary_recruiter_id,
            senior_recruiter_id=data.senior_recruiter_id,
            psychologist_required=data.psychologist_required,
            presentation_target=data.presentation_target,
            tags=data.tags,
            created_by=self.auth.user_id,
            draft_at=now,
            sla_target_days=90 if data.job_type == "executive" else 60,
        )
        self._apply_agreement_fees(job, agreement)

        for idx, req in enumerate(data.requirements):
            job.requirements.append(
                JobRequirement(
                    tenant_id=self.auth.tenant_id,
                    requirement_type=req.requirement_type,
                    requirement_value=req.requirement_value,
                    is_required=req.is_required,
                    weight=req.weight,
                    sort_order=req.sort_order or idx,
                )
            )

        self.db.add(job)
        self.db.flush()
        self._audit(job.id, AuditEventType.CREATED, {"title": job.title})
        self.db.refresh(job)
        return self._to_detail(job)

    def get_job(self, job_id: uuid.UUID) -> JobDetailResponse:
        self.auth.require_permission("job:read")
        return self._to_detail(self._get_job_or_404(job_id))

    def update_job(self, job_id: uuid.UUID, data: JobUpdateRequest) -> JobDetailResponse:
        self.auth.require_permission("job:update")
        job = self._get_job_or_404(job_id)

        if job.status in TERMINAL_STATUSES:
            raise HTTPException(status.HTTP_409_CONFLICT, detail="Cannot update terminal job")

        changes: dict = {}
        for field, value in data.model_dump(exclude_unset=True).items():
            if value is not None and getattr(job, field) != value:
                changes[field] = {"from": str(getattr(job, field)), "to": str(value)}
                setattr(job, field, value)

        if changes:
            self._audit(job.id, AuditEventType.UPDATED, changes)

        self.db.flush()
        return self._to_detail(job)

    def delete_job(self, job_id: uuid.UUID) -> None:
        self.auth.require_permission("job:delete")
        job = self._get_job_or_404(job_id)
        job.deleted_at = datetime.now(UTC)
        self._audit(job.id, AuditEventType.UPDATED, {"action": "soft_delete"})

    def submit_for_approval(self, job_id: uuid.UUID) -> JobDetailResponse:
        self.auth.require_permission("job:update")
        job = self._get_job_or_404(job_id)
        if job.status != JobStatus.DRAFT:
            raise HTTPException(status.HTTP_409_CONFLICT, detail="Only draft jobs can be submitted")
        job.pending_approval = True
        self._audit(job.id, AuditEventType.UPDATED, {"action": "submitted_for_approval"})
        return self._to_detail(job)

    def approve_job(self, job_id: uuid.UUID) -> JobDetailResponse:
        self.auth.require_permission("job:approve")
        return self._change_status(job_id, JobStatus.APPROVED, AuditEventType.APPROVED)

    def reject_approval(self, job_id: uuid.UUID, reason: str) -> JobDetailResponse:
        self.auth.require_permission("job:approve")
        job = self._get_job_or_404(job_id)
        job.pending_approval = False
        self._audit(job.id, AuditEventType.REJECTED, {"reason": reason})
        return self._to_detail(job)

    def change_status(self, job_id: uuid.UUID, data: StatusChangeRequest) -> JobDetailResponse:
        self.auth.require_permission("job:update")
        target = JobStatus(data.target_status)
        return self._change_status(job_id, target, AuditEventType.STATUS_CHANGED, data.notes)

    def cancel_job(self, job_id: uuid.UUID, data: CancelJobRequest) -> JobDetailResponse:
        self.auth.require_permission("job:cancel")
        job = self._get_job_or_404(job_id)
        if job.status in (JobStatus.FILLED, JobStatus.GUARANTEED, JobStatus.CLOSED):
            raise HTTPException(status.HTTP_409_CONFLICT, detail="Cannot cancel filled/closed job")
        job.cancellation_reason = data.cancellation_reason
        job.cancellation_notes = data.cancellation_notes
        return self._change_status(
            job_id, JobStatus.CANCELLED, AuditEventType.CANCELLED, data.cancellation_notes
        )

    def _change_status(
        self,
        job_id: uuid.UUID,
        target: JobStatus,
        audit_event: AuditEventType,
        notes: str | None = None,
    ) -> JobDetailResponse:
        job = self._get_job_or_404(job_id)
        from_status = JobStatus(job.status)

        try:
            validate_transition(from_status, target)
        except ValueError as exc:
            raise HTTPException(status.HTTP_409_CONFLICT, detail=str(exc)) from exc

        if target == JobStatus.APPROVED:
            if not job.primary_recruiter_id:
                raise HTTPException(
                    status.HTTP_400_BAD_REQUEST,
                    detail="Primary recruiter required for approval",
                )
            job.pending_approval = False

        job.status = target.value
        ts_field = STATUS_TIMESTAMP_MAP.get(target)
        if ts_field:
            setattr(job, ts_field, datetime.now(UTC))

        self.db.add(
            JobStatusHistory(
                tenant_id=self.auth.tenant_id,
                job_id=job.id,
                from_status=from_status.value,
                to_status=target.value,
                changed_by=self.auth.user_id,
                notes=notes,
            )
        )
        self._audit(
            job.id,
            audit_event,
            {"from_status": from_status.value, "to_status": target.value, "notes": notes},
        )

        if target == JobStatus.APPROVED and job.primary_recruiter_id:
            self._change_status_internal(job, JobStatus.OPEN)

        self.db.flush()
        return self._to_detail(job)

    def _change_status_internal(self, job: Job, target: JobStatus) -> None:
        from_status = JobStatus(job.status)
        validate_transition(from_status, target)
        job.status = target.value
        ts_field = STATUS_TIMESTAMP_MAP.get(target)
        if ts_field:
            setattr(job, ts_field, datetime.now(UTC))
        self.db.add(
            JobStatusHistory(
                tenant_id=self.auth.tenant_id,
                job_id=job.id,
                from_status=from_status.value,
                to_status=target.value,
                changed_by=self.auth.user_id,
                notes="Auto-transition after approval",
            )
        )

    def assign_team(self, job_id: uuid.UUID, data: AssignTeamRequest) -> JobDetailResponse:
        self.auth.require_permission("job:assign")
        job = self._get_job_or_404(job_id)

        job.team_members.clear()
        job.primary_recruiter_id = data.primary_recruiter_id
        job.senior_recruiter_id = data.senior_recruiter_id

        job.team_members.append(
            JobTeamMember(
                tenant_id=self.auth.tenant_id,
                user_id=data.primary_recruiter_id,
                role=TeamRole.PRIMARY,
                assigned_by=self.auth.user_id,
            )
        )
        for uid in data.secondary_recruiter_ids[:3]:
            job.team_members.append(
                JobTeamMember(
                    tenant_id=self.auth.tenant_id,
                    user_id=uid,
                    role=TeamRole.SECONDARY,
                    assigned_by=self.auth.user_id,
                )
            )
        if data.researcher_id:
            job.team_members.append(
                JobTeamMember(
                    tenant_id=self.auth.tenant_id,
                    user_id=data.researcher_id,
                    role=TeamRole.RESEARCHER,
                    assigned_by=self.auth.user_id,
                )
            )

        self._audit(job.id, AuditEventType.ASSIGNED, data.model_dump(mode="json"))
        self.db.flush()
        return self._to_detail(job)

    def replace_requirements(
        self, job_id: uuid.UUID, data: RequirementsReplaceRequest
    ) -> JobDetailResponse:
        self.auth.require_permission("job:update")
        job = self._get_job_or_404(job_id)
        job.requirements.clear()
        for idx, req in enumerate(data.requirements):
            job.requirements.append(
                JobRequirement(
                    tenant_id=self.auth.tenant_id,
                    requirement_type=req.requirement_type,
                    requirement_value=req.requirement_value,
                    is_required=req.is_required,
                    weight=req.weight,
                    sort_order=req.sort_order or idx,
                )
            )
        self.db.flush()
        return self._to_detail(job)

    def add_note(self, job_id: uuid.UUID, data: NoteCreateRequest) -> JobDetailResponse:
        self.auth.require_permission("job:update")
        job = self._get_job_or_404(job_id)
        note = JobNote(
            tenant_id=self.auth.tenant_id,
            job_id=job.id,
            content=data.content,
            created_by=self.auth.user_id,
        )
        self.db.add(note)
        self._audit(job.id, AuditEventType.NOTE_ADDED, {"content_preview": data.content[:100]})
        self.db.flush()
        self.db.refresh(job)
        return self._to_detail(job)

    def add_internal_comment(
        self, job_id: uuid.UUID, data: InternalCommentCreateRequest
    ) -> JobDetailResponse:
        self.auth.require_permission("job:update")
        job = self._get_job_or_404(job_id)
        comment = JobInternalComment(
            tenant_id=self.auth.tenant_id,
            job_id=job.id,
            content=data.content,
            created_by=self.auth.user_id,
        )
        self.db.add(comment)
        self._audit(job.id, AuditEventType.COMMENT_ADDED, {"content_preview": data.content[:100]})
        self.db.flush()
        self.db.refresh(job)
        return self._to_detail(job)

    def get_timeline(self, job_id: uuid.UUID) -> TimelineResponse:
        self.auth.require_permission("job:read")
        job = self._get_job_or_404(job_id)

        history = self.db.scalars(
            select(JobStatusHistory)
            .where(JobStatusHistory.job_id == job_id)
            .order_by(JobStatusHistory.created_at.desc())
        ).all()
        audits = self.db.scalars(
            select(JobAuditLog)
            .where(JobAuditLog.job_id == job_id)
            .order_by(JobAuditLog.created_at.desc())
        ).all()

        return TimelineResponse(
            status_history=history,
            audit_logs=audits,
            notes=sorted(job.notes, key=lambda n: n.created_at, reverse=True),
            internal_comments=sorted(job.internal_comments, key=lambda c: c.created_at, reverse=True),
        )

    def get_audit_logs(self, job_id: uuid.UUID, limit: int = 50) -> list:
        self.auth.require_permission("job:read")
        self._get_job_or_404(job_id)
        return list(
            self.db.scalars(
                select(JobAuditLog)
                .where(JobAuditLog.job_id == job_id)
                .order_by(JobAuditLog.created_at.desc())
                .limit(limit)
            ).all()
        )

    def generate_jd(self, job_id: uuid.UUID, client_brief: str | None = None) -> str:
        self.auth.require_permission("ai:use")
        job = self._get_job_or_404(job_id)
        brief = client_brief or job.internal_notes or job.title
        description = (
            f"## {job.title}\n\n"
            f"**Location:** {job.location_city}, {job.location_country} ({job.location_type})\n\n"
            f"**About the role**\n\n"
            f"We are seeking a talented {job.seniority_level.replace('_', ' ')} professional "
            f"for a {job.job_type} search.\n\n"
            f"**Client brief**\n\n{brief}\n\n"
            f"**Requirements**\n\n"
            + "\n".join(f"- {r.requirement_value}" for r in job.requirements)
            + "\n\n*This description was AI-generated. Review and edit before publishing.*"
        )
        self._audit(
            job.id,
            AuditEventType.AI_GENERATED,
            {"feature_id": "AI-J01", "client_brief_length": len(brief)},
        )
        return description

    def list_companies(self) -> list[CompanyOption]:
        rows = self.db.scalars(
            select(Company).where(
                Company.tenant_id == self.auth.tenant_id,
                Company.status.in_(["customer", "active_customer"]),
            )
        ).all()
        return [CompanyOption(id=c.id, name=c.name) for c in rows]

    def list_agreements(self, company_id: uuid.UUID | None = None) -> list[AgreementOption]:
        stmt = select(ServiceAgreement).where(
            ServiceAgreement.tenant_id == self.auth.tenant_id,
            ServiceAgreement.status == "active",
        )
        if company_id:
            stmt = stmt.where(ServiceAgreement.company_id == company_id)
        rows = self.db.scalars(stmt).all()
        return [
            AgreementOption(
                id=a.id,
                name=a.name,
                company_id=a.company_id,
                fee_type=a.fee_type,
                fee_percentage=a.fee_percentage,
                guarantee_days=a.guarantee_days,
            )
            for a in rows
        ]

    def list_approvals(self) -> JobListResponse:
        self.auth.require_permission("job:approve")
        return self.list_jobs(pending_approval=True, status_filter=["draft"])

    def upload_document(
        self,
        job_id: uuid.UUID,
        filename: str,
        content: bytes,
        mime_type: str,
    ) -> JobDetailResponse:
        self.auth.require_permission("job:update")
        job = self._get_job_or_404(job_id)
        storage_path = f"tenants/{self.auth.tenant_id}/jobs/{job_id}/{filename}"
        doc = JobDocument(
            tenant_id=self.auth.tenant_id,
            job_id=job.id,
            filename=filename,
            storage_path=storage_path,
            mime_type=mime_type,
            size_bytes=len(content),
            uploaded_by=self.auth.user_id,
        )
        self.db.add(doc)
        self._audit(
            job.id,
            AuditEventType.DOCUMENT_UPLOADED,
            {"filename": filename, "size_bytes": len(content)},
        )
        self.db.flush()
        self.db.refresh(job)
        return self._to_detail(job)
