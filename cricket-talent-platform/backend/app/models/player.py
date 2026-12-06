"""Player model"""

from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
from sqlalchemy.sql import func
from app.db.database import Base


class Player(Base):
    """Player model"""

    __tablename__ = "players"

    id = Column(Integer, primary_key=True, index=True)

    # Player IDs
    player_number = Column(Integer, unique=True, nullable=False, index=True)
    player_id = Column(String(50), unique=True, nullable=False, index=True)

    # Basic Information
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=True)
    phone = Column(String(20), nullable=True)
    age = Column(Integer, nullable=True)
    location = Column(String(100), nullable=True)

    # Cricket Information
    playing_role = Column(String(50), nullable=True)
    batting_style = Column(String(50), nullable=True)
    bowling_style = Column(String(50), nullable=True)

    # AI Scores
    batting_score = Column(Float, default=0.0)
    bowling_score = Column(Float, default=0.0)
    fielding_score = Column(Float, default=0.0)
    overall_score = Column(Float, default=0.0)

    # Instagram-style Profile
    bio = Column(Text, nullable=True)
    profile_picture = Column(String(500), nullable=True)

    # Status
    is_active = Column(Boolean, default=True)
    verified = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    def __repr__(self):
        return f"<Player {self.name}>"