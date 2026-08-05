"""Job status transition state machine."""

from sori.domain.jobs.enums import JobStatus

VALID_TRANSITIONS: dict[JobStatus, set[JobStatus]] = {
    JobStatus.DRAFT: {JobStatus.APPROVED, JobStatus.CANCELLED},
    JobStatus.APPROVED: {JobStatus.OPEN, JobStatus.CANCELLED},
    JobStatus.OPEN: {JobStatus.PUBLISHED, JobStatus.RECRUITING, JobStatus.CANCELLED},
    JobStatus.PUBLISHED: {JobStatus.RECRUITING, JobStatus.CANCELLED},
    JobStatus.RECRUITING: {JobStatus.INTERVIEW, JobStatus.CANCELLED},
    JobStatus.INTERVIEW: {JobStatus.OFFER, JobStatus.CANCELLED},
    JobStatus.OFFER: {JobStatus.FILLED, JobStatus.CANCELLED},
    JobStatus.FILLED: {JobStatus.GUARANTEED},
    JobStatus.GUARANTEED: {JobStatus.CLOSED},
    JobStatus.CLOSED: set(),
    JobStatus.CANCELLED: set(),
}

TERMINAL_STATUSES = {JobStatus.CLOSED, JobStatus.CANCELLED}

ACTIVE_STATUSES = {
    JobStatus.OPEN,
    JobStatus.PUBLISHED,
    JobStatus.RECRUITING,
    JobStatus.INTERVIEW,
    JobStatus.OFFER,
}

ARCHIVE_STATUSES = {JobStatus.FILLED, JobStatus.GUARANTEED, JobStatus.CLOSED, JobStatus.CANCELLED}


def can_transition(from_status: JobStatus, to_status: JobStatus) -> bool:
    """Return True if the transition is allowed by the state machine."""
    return to_status in VALID_TRANSITIONS.get(from_status, set())


def validate_transition(from_status: JobStatus, to_status: JobStatus) -> None:
    """Raise ValueError if transition is invalid."""
    if not can_transition(from_status, to_status):
        raise ValueError(f"Invalid status transition from '{from_status}' to '{to_status}'")
