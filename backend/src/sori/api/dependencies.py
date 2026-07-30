"""Shared FastAPI dependencies for request-scoped resources."""

from collections.abc import Generator

from sqlalchemy.orm import Session

from sori.infrastructure.persistence.session import get_session_factory


def get_db_session() -> Generator[Session, None, None]:
    """Provide a transactional SQLAlchemy session per request."""
    session_factory = get_session_factory()
    session = session_factory()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
