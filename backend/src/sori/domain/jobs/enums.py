"""Job domain enumerations."""

from enum import StrEnum


class JobStatus(StrEnum):
    DRAFT = "draft"
    APPROVED = "approved"
    OPEN = "open"
    PUBLISHED = "published"
    RECRUITING = "recruiting"
    INTERVIEW = "interview"
    OFFER = "offer"
    FILLED = "filled"
    GUARANTEED = "guaranteed"
    CLOSED = "closed"
    CANCELLED = "cancelled"


class JobType(StrEnum):
    EXECUTIVE = "executive"
    PROFESSIONAL = "professional"
    MASS = "mass"


class SeniorityLevel(StrEnum):
    ENTRY = "entry"
    MID = "mid"
    SENIOR = "senior"
    DIRECTOR = "director"
    C_SUITE = "c_suite"


class EmploymentType(StrEnum):
    FULL_TIME = "full_time"
    PART_TIME = "part_time"
    CONTRACT = "contract"
    TEMPORARY = "temporary"


class LocationType(StrEnum):
    ONSITE = "onsite"
    REMOTE = "remote"
    HYBRID = "hybrid"


class Priority(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class FeeType(StrEnum):
    CONTINGENCY = "contingency"
    RETAINED = "retained"
    FLAT = "flat"


class RequirementType(StrEnum):
    SKILL = "skill"
    EDUCATION = "education"
    CERTIFICATION = "certification"
    LANGUAGE = "language"
    EXPERIENCE = "experience"


class TeamRole(StrEnum):
    PRIMARY = "primary"
    SECONDARY = "secondary"
    RESEARCHER = "researcher"
    PSYCHOLOGIST = "psychologist"


class CancellationReason(StrEnum):
    CLIENT_WITHDREW = "client_withdrew"
    POSITION_FILLED_INTERNALLY = "position_filled_internally"
    BUDGET_CUT = "budget_cut"
    REQUIREMENTS_CHANGED = "requirements_changed"
    DUPLICATE = "duplicate"
    OTHER = "other"


class AuditEventType(StrEnum):
    CREATED = "job.created"
    UPDATED = "job.updated"
    STATUS_CHANGED = "job.status_changed"
    APPROVED = "job.approved"
    REJECTED = "job.rejected"
    ASSIGNED = "job.assigned"
    CANCELLED = "job.cancelled"
    DOCUMENT_UPLOADED = "job.document_uploaded"
    NOTE_ADDED = "job.note_added"
    COMMENT_ADDED = "job.comment_added"
    AI_GENERATED = "job.ai_generated"
    EXPORTED = "job.exported"
