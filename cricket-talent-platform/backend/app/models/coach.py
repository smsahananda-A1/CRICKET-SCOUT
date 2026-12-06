
from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Integer,
    String,
    Text,
)

from app.db.database import Base


class Coach(Base):
    __tablename__ = "coaches"

    id = Column(Integer, primary_key=True, index=True)

    # Coach identity
    coach_id = Column(
        String(50),
        unique=True,
        index=True,
    )

    name = Column(String(150), nullable=False)
    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )

    password = Column(String(255), nullable=False)

    # Contact information
    phone = Column(String(30), nullable=True)
    academy = Column(String(200), nullable=True)
    experience = Column(Integer, nullable=True)

    # Coach profile
    bio = Column(Text, nullable=True)
    profile_picture = Column(String(500), nullable=True)

    # Verification
    is_verified = Column(
        Boolean,
        default=False,
        nullable=False,
    )

    verification_status = Column(
        String(30),
        default="pending",
        nullable=False,
    )

    verified_at = Column(DateTime, nullable=True)

    # Account creation
    created_at = Column(
        DateTime,
        default=datetime.utcnow,
    )
