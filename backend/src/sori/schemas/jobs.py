"""Pydantic schemas for Jobs API."""

from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

# --- Shared ---


class RequirementSchema(BaseModel):
    id: UUID | None = None
    requirement_type: str
    requirement_value: str
    is_required: bool = True
    weight: int | None = None
    sort_order: int = 0


class TeamMemberSchema(BaseModel):
    user_id: UUID
    role: str


class DocumentSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    filename: str
    mime_type: str
    size_bytes: int
    uploaded_by: UUID
    created_at: datetime


class NoteSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    content: str
    created_by: UUID
    created_at: datetime


class InternalCommentSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    content: str
    created_by: UUID
    created_at: datetime


class AuditLogSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    event_type: str
    actor_id: UUID
    metadata_json: dict | None = None
    created_at: datetime


class StatusHistorySchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    from_status: str | None
    to_status: str
    changed_by: UUID
    notes: str | None
    created_at: datetime


# --- Requests ---


class JobCreateRequest(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    company_id: UUID
    service_agreement_id: UUID
    job_type: str = "professional"
    seniority_level: str = "mid"
    employment_type: str = "full_time"
    department: str | None = None
    location_type: str = "hybrid"
    location_city: str = ""
    location_country: str = "US"
    salary_min: Decimal = Decimal("0")
    salary_max: Decimal = Decimal("0")
    salary_currency: str = "USD"
    salary_period: str = "annual"
    headcount: int = Field(default=1, ge=1, le=100)
    priority: str = "medium"
    is_confidential: bool = False
    description: str | None = None
    internal_notes: str | None = None
    target_start_date: date | None = None
    primary_recruiter_id: UUID | None = None
    senior_recruiter_id: UUID | None = None
    psychologist_required: bool = False
    presentation_target: int = 3
    requirements: list[RequirementSchema] = Field(default_factory=list)
    tags: list[str] | None = None


class JobUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    department: str | None = None
    employment_type: str | None = None
    location_type: str | None = None
    location_city: str | None = None
    location_country: str | None = None
    salary_min: Decimal | None = None
    salary_max: Decimal | None = None
    salary_currency: str | None = None
    salary_period: str | None = None
    headcount: int | None = Field(default=None, ge=1, le=100)
    priority: str | None = None
    is_confidential: bool | None = None
    description: str | None = None
    internal_notes: str | None = None
    target_start_date: date | None = None
    primary_recruiter_id: UUID | None = None
    senior_recruiter_id: UUID | None = None
    tags: list[str] | None = None


class StatusChangeRequest(BaseModel):
    target_status: str
    notes: str | None = None


class CancelJobRequest(BaseModel):
    cancellation_reason: str
    cancellation_notes: str | None = None


class AssignTeamRequest(BaseModel):
    primary_recruiter_id: UUID
    senior_recruiter_id: UUID | None = None
    secondary_recruiter_ids: list[UUID] = Field(default_factory=list)
    researcher_id: UUID | None = None


class RejectApprovalRequest(BaseModel):
    reason: str


class NoteCreateRequest(BaseModel):
    content: str = Field(min_length=1, max_length=5000)


class InternalCommentCreateRequest(BaseModel):
    content: str = Field(min_length=1, max_length=5000)


class RequirementsReplaceRequest(BaseModel):
    requirements: list[RequirementSchema]


class AIGenerateJDRequest(BaseModel):
    client_brief: str | None = None


# --- Responses ---


class JobListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    reference_code: str
    title: str
    company_id: UUID
    company_name: str | None = None
    status: str
    priority: str
    job_type: str
    primary_recruiter_id: UUID | None
    candidate_count: int
    estimated_fee: Decimal | None
    opened_at: datetime | None
    updated_at: datetime
    is_confidential: bool
    pending_approval: bool


class JobDetailResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    tenant_id: UUID
    reference_code: str
    title: str
    company_id: UUID
    company_name: str | None = None
    service_agreement_id: UUID
    service_agreement_name: str | None = None
    status: str
    job_type: str
    seniority_level: str
    employment_type: str
    department: str | None
    location_type: str
    location_city: str
    location_country: str
    salary_min: Decimal
    salary_max: Decimal
    salary_currency: str
    salary_period: str
    headcount: int
    priority: str
    is_confidential: bool
    description: str | None
    internal_notes: str | None
    target_start_date: date | None
    fee_type: str
    fee_percentage: Decimal | None
    flat_fee_amount: Decimal | None
    guarantee_days: int
    estimated_fee: Decimal | None
    primary_recruiter_id: UUID | None
    senior_recruiter_id: UUID | None
    psychologist_required: bool
    presentation_target: int
    pending_approval: bool
    cancellation_reason: str | None
    cancellation_notes: str | None
    sla_target_days: int
    candidate_count: int
    tags: list[str] | None
    created_by: UUID
    created_at: datetime
    updated_at: datetime
    draft_at: datetime | None
    approved_at: datetime | None
    opened_at: datetime | None
    published_at: datetime | None
    recruiting_at: datetime | None
    first_interview_at: datetime | None
    offer_at: datetime | None
    filled_at: datetime | None
    guaranteed_at: datetime | None
    closed_at: datetime | None
    cancelled_at: datetime | None
    requirements: list[RequirementSchema] = Field(default_factory=list)
    team_members: list[TeamMemberSchema] = Field(default_factory=list)
    documents: list[DocumentSchema] = Field(default_factory=list)
    notes: list[NoteSchema] = Field(default_factory=list)
    internal_comments: list[InternalCommentSchema] = Field(default_factory=list)


class JobListResponse(BaseModel):
    items: list[JobListItem]
    total: int
    page: int
    page_size: int
    pages: int


class AuditLogListResponse(BaseModel):
    items: list[AuditLogSchema]
    total: int


class TimelineResponse(BaseModel):
    status_history: list[StatusHistorySchema]
    audit_logs: list[AuditLogSchema]
    notes: list[NoteSchema]
    internal_comments: list[InternalCommentSchema]


class AIGenerateJDResponse(BaseModel):
    description: str
    feature_id: str = "AI-J01"
    message: str = "AI-generated draft. Review and edit before saving."


class CompanyOption(BaseModel):
    id: UUID
    name: str


class AgreementOption(BaseModel):
    id: UUID
    name: str
    company_id: UUID
    fee_type: str
    fee_percentage: Decimal | None
    guarantee_days: int


class MessageResponse(BaseModel):
    message: str
