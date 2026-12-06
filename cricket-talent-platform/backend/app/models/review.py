from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, Text

from app.db.database import Base


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    player_id = Column(Integer, index=True, nullable=False)
    video_id = Column(Integer, index=True, nullable=False)

    batting_score = Column(Integer, default=0)    # 0 - 100
    bowling_score = Column(Integer, default=0)
    fielding_score = Column(Integer, default=0)
    overall_score = Column(Integer, default=0)
    coach_feedback = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)