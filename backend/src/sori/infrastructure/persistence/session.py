"""SQLAlchemy engine and session factory management."""

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

_engine: Engine | None = None
_session_factory: sessionmaker[Session] | None = None


def init_engine(database_url: str) -> Engine:
    """Initialize the global SQLAlchemy engine and session factory."""
    global _engine, _session_factory

    _engine = create_engine(
        database_url,
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=20,
        connect_args={"connect_timeout": 5},
    )
    _session_factory = sessionmaker(
        bind=_engine,
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
    )

    return _engine


def get_engine() -> Engine:
    """Return the active SQLAlchemy engine."""
    if _engine is None:
        raise RuntimeError("Database engine has not been initialized. Call init_engine() first.")
    return _engine


def get_session_factory() -> sessionmaker[Session]:
    """Return the active session factory."""
    if _session_factory is None:
        raise RuntimeError(
            "Session factory has not been initialized. Call init_engine() first."
        )
    return _session_factory


async def dispose_engine() -> None:
    """Dispose of the engine connection pool on shutdown."""
    global _engine, _session_factory

    if _engine is not None:
        _engine.dispose()
        _engine = None
        _session_factory = None
