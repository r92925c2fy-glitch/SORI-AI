"""SQLAlchemy declarative base for all ORM models.

Domain models will inherit from this base in future sprints.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""

    pass
