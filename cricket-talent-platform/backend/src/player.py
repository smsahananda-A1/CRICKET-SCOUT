"""Player database model."""

from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
from sqlalchemy.sql import func

from app.db.database import Base


class Player(Base):
    """Cricket player model."""

    __tablename__ = "players"

    # Primary key
    id = Column(Integer, primary_key=True, index=True)

    # Player identification
    player_number = Column(
        Integer,
        unique=True,
        nullable=False,
        index=True
    )

    player_id = Column(
        String(50),
        unique=True,
        nullable=False,
        index=True
    )

    # Basic information
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    phone = Column(String(20), nullable=True)
    age = Column(Integer, nullable=True)
    location = Column(String(100), nullable=True)

    # Cricket information
    playing_role = Column(String(50), nullable=True)
    batting_style = Column(String(50), nullable=True)
    bowling_style = Column(String(50), nullable=True)

    # Performance scores
    batting_score = Column(Float, default=0.0)
    bowling_score = Column(Float, default=0.0)
    fielding_score = Column(Float, default=0.0)
    overall_score = Column(Float, default=0.0)

    # Profile information
    bio = Column(Text, nullable=True)
    profile_picture = Column(String(500), nullable=True)

    # Account status
    is_active = Column(Boolean, default=True)
    verified = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )

    def __repr__(self):
        return f"<Player {self.player_id} - {self.name}>"