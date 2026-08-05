"""Jobs REST API endpoints."""

import uuid

from fastapi import APIRouter, Depends, File, Query, UploadFile
from sqlalchemy.orm import Session

from sori.api.auth import AuthContext, get_auth_context, require_permission
from sori.api.dependencies import get_db_session
from sori.application.jobs.service import JobService
from sori.schemas.jobs import (
    AIGenerateJDRequest,
    AIGenerateJDResponse,
    AgreementOption,
    AssignTeamRequest,
    AuditLogListResponse,
    AuditLogSchema,
    CancelJobRequest,
    CompanyOption,
    InternalCommentCreateRequest,
    JobCreateRequest,
    JobDetailResponse,
    JobListResponse,
    JobUpdateRequest,
    MessageResponse,
    NoteCreateRequest,
    RejectApprovalRequest,
    RequirementsReplaceRequest,
    StatusChangeRequest,
    TimelineResponse,
)

router = APIRouter(prefix="/jobs", tags=["Jobs"])


def _service(db: Session = Depends(get_db_session), auth: AuthContext = Depends(get_auth_context)) -> JobService:
    return JobService(db, auth)


@router.get("", response_model=JobListResponse)
def list_jobs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    q: str | None = None,
    status: list[str] | None = Query(default=None),
    priority: list[str] | None = Query(default=None),
    job_type: list[str] | None = Query(default=None),
    company_id: uuid.UUID | None = None,
    assignee: str | None = None,
    pending_approval: bool | None = None,
    archived: bool = False,
    sort_by: str = "updated_at",
    sort_dir: str = "desc",
    svc: JobService = Depends(_service),
) -> JobListResponse:
    return svc.list_jobs(
        page=page,
        page_size=page_size,
        q=q,
        status_filter=status,
        priority=priority,
        job_type=job_type,
        company_id=company_id,
        assignee_me=assignee == "me",
        pending_approval=pending_approval,
        archived=archived,
        sort_by=sort_by,
        sort_dir=sort_dir,
    )


@router.post("", response_model=JobDetailResponse, status_code=201)
def create_job(
    data: JobCreateRequest,
    svc: JobService = Depends(_service),
    _auth: AuthContext = Depends(require_permission("job:create")),
) -> JobDetailResponse:
    return svc.create_job(data)


@router.get("/approvals", response_model=JobListResponse)
def list_approvals(
    svc: JobService = Depends(_service),
    _auth: AuthContext = Depends(require_permission("job:approve")),
) -> JobListResponse:
    return svc.list_approvals()


@router.get("/companies", response_model=list[CompanyOption])
def list_companies(svc: JobService = Depends(_service)) -> list[CompanyOption]:
    return svc.list_companies()


@router.get("/agreements", response_model=list[AgreementOption])
def list_agreements(
    company_id: uuid.UUID | None = None,
    svc: JobService = Depends(_service),
) -> list[AgreementOption]:
    return svc.list_agreements(company_id)


@router.get("/{job_id}", response_model=JobDetailResponse)
def get_job(job_id: uuid.UUID, svc: JobService = Depends(_service)) -> JobDetailResponse:
    return svc.get_job(job_id)


@router.patch("/{job_id}", response_model=JobDetailResponse)
def update_job(
    job_id: uuid.UUID,
    data: JobUpdateRequest,
    svc: JobService = Depends(_service),
    _auth: AuthContext = Depends(require_permission("job:update")),
) -> JobDetailResponse:
    return svc.update_job(job_id, data)


@router.delete("/{job_id}", response_model=MessageResponse)
def delete_job(
    job_id: uuid.UUID,
    svc: JobService = Depends(_service),
    _auth: AuthContext = Depends(require_permission("job:delete")),
) -> MessageResponse:
    svc.delete_job(job_id)
    return MessageResponse(message="Job deleted")


@router.post("/{job_id}/submit", response_model=JobDetailResponse)
def submit_for_approval(job_id: uuid.UUID, svc: JobService = Depends(_service)) -> JobDetailResponse:
    return svc.submit_for_approval(job_id)


@router.post("/{job_id}/approve", response_model=JobDetailResponse)
def approve_job(
    job_id: uuid.UUID,
    svc: JobService = Depends(_service),
    _auth: AuthContext = Depends(require_permission("job:approve")),
) -> JobDetailResponse:
    return svc.approve_job(job_id)


@router.post("/{job_id}/reject", response_model=JobDetailResponse)
def reject_approval(
    job_id: uuid.UUID,
    data: RejectApprovalRequest,
    svc: JobService = Depends(_service),
    _auth: AuthContext = Depends(require_permission("job:approve")),
) -> JobDetailResponse:
    return svc.reject_approval(job_id, data.reason)


@router.post("/{job_id}/status", response_model=JobDetailResponse)
def change_status(
    job_id: uuid.UUID,
    data: StatusChangeRequest,
    svc: JobService = Depends(_service),
) -> JobDetailResponse:
    return svc.change_status(job_id, data)


@router.post("/{job_id}/cancel", response_model=JobDetailResponse)
def cancel_job(
    job_id: uuid.UUID,
    data: CancelJobRequest,
    svc: JobService = Depends(_service),
) -> JobDetailResponse:
    return svc.cancel_job(job_id, data)


@router.post("/{job_id}/assign", response_model=JobDetailResponse)
def assign_team(
    job_id: uuid.UUID,
    data: AssignTeamRequest,
    svc: JobService = Depends(_service),
    _auth: AuthContext = Depends(require_permission("job:assign")),
) -> JobDetailResponse:
    return svc.assign_team(job_id, data)


@router.put("/{job_id}/requirements", response_model=JobDetailResponse)
def replace_requirements(
    job_id: uuid.UUID,
    data: RequirementsReplaceRequest,
    svc: JobService = Depends(_service),
) -> JobDetailResponse:
    return svc.replace_requirements(job_id, data)


@router.get("/{job_id}/audit-logs", response_model=AuditLogListResponse)
def get_audit_logs(
    job_id: uuid.UUID,
    limit: int = Query(50, ge=1, le=200),
    svc: JobService = Depends(_service),
) -> AuditLogListResponse:
    logs = svc.get_audit_logs(job_id, limit)
    return AuditLogListResponse(items=[AuditLogSchema.model_validate(l) for l in logs], total=len(logs))


@router.get("/{job_id}/timeline", response_model=TimelineResponse)
def get_timeline(job_id: uuid.UUID, svc: JobService = Depends(_service)) -> TimelineResponse:
    return svc.get_timeline(job_id)


@router.post("/{job_id}/notes", response_model=JobDetailResponse)
def add_note(
    job_id: uuid.UUID,
    data: NoteCreateRequest,
    svc: JobService = Depends(_service),
) -> JobDetailResponse:
    return svc.add_note(job_id, data)


@router.post("/{job_id}/internal-comments", response_model=JobDetailResponse)
def add_internal_comment(
    job_id: uuid.UUID,
    data: InternalCommentCreateRequest,
    svc: JobService = Depends(_service),
) -> JobDetailResponse:
    return svc.add_internal_comment(job_id, data)


@router.post("/{job_id}/ai/generate-jd", response_model=AIGenerateJDResponse)
def generate_jd(
    job_id: uuid.UUID,
    data: AIGenerateJDRequest | None = None,
    svc: JobService = Depends(_service),
    _auth: AuthContext = Depends(require_permission("ai:use")),
) -> AIGenerateJDResponse:
    brief = data.client_brief if data else None
    description = svc.generate_jd(job_id, brief)
    return AIGenerateJDResponse(description=description)


@router.post("/{job_id}/documents", response_model=JobDetailResponse)
async def upload_document(
    job_id: uuid.UUID,
    file: UploadFile = File(...),
    svc: JobService = Depends(_service),
) -> JobDetailResponse:
    content = await file.read()
    mime = file.content_type or "application/octet-stream"
    filename = file.filename or "upload.bin"
    return svc.upload_document(job_id, filename, content, mime)
