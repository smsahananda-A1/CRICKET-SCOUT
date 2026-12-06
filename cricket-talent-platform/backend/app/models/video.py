"""Video model"""

from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.sql import func
from app.db.database import Base

class Video(Base):
    """Video model"""
    
    __tablename__ = "videos"
    
    id = Column(Integer, primary_key=True, index=True)
    player_id = Column(Integer, ForeignKey("players.id"), nullable=False)
    
    filename = Column(String(500), nullable=False)
    file_path = Column(String(1000), nullable=False)
    video_url = Column(String(1000), nullable=True)
    file_size = Column(Float, nullable=True)
    duration = Column(Float, nullable=True)
    
    video_type = Column(String(50), nullable=True)
    status = Column(String(50), default="pending")
    progress = Column(Float, default=0.0)
    
    analysis_data = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    processed_at = Column(DateTime(timezone=True), nullable=True)
    
    def __repr__(self):
        return f"<Video {self.filename}>"