"""Helper utilities for the Cricket Talent Scout backend."""

from sqlalchemy.orm import DeclarativeMeta


def serialize_model(instance):
    """Convert a SQLAlchemy model instance into a JSON-serializable dict."""
    if instance is None:
        return None

    if not isinstance(instance.__class__, DeclarativeMeta):
        raise ValueError("serialize_model expects a SQLAlchemy declarative model instance")

    serialized = {}
    for column in instance.__table__.columns:
        serialized[column.name] = getattr(instance, column.name)
    return serialized
