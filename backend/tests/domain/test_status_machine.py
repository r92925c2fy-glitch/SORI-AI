"""Status machine unit tests."""

import pytest

from sori.domain.jobs.enums import JobStatus
from sori.domain.jobs.status_machine import can_transition, validate_transition


def test_draft_to_approved() -> None:
    assert can_transition(JobStatus.DRAFT, JobStatus.APPROVED)


def test_draft_to_filled_invalid() -> None:
    assert not can_transition(JobStatus.DRAFT, JobStatus.FILLED)


def test_cancel_from_recruiting() -> None:
    assert can_transition(JobStatus.RECRUITING, JobStatus.CANCELLED)


def test_validate_raises_on_invalid() -> None:
    with pytest.raises(ValueError, match="Invalid status transition"):
        validate_transition(JobStatus.CLOSED, JobStatus.OPEN)
