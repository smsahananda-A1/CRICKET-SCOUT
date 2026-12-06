"""Review API endpoints"""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.review import Review
from app.utils import serialize_model


router = APIRouter(
    prefix="/api/reviews",
    tags=["Reviews"],
)


# ============================================
# REVIEW CREATE MODEL
# ============================================

class ReviewCreate(BaseModel):
    player_id: int
    video_id: int

    batting_score: int = Field(
        0,
        ge=0,
        le=100
    )

    bowling_score: int = Field(
        0,
        ge=0,
        le=100
    )

    fielding_score: int = Field(
        0,
        ge=0,
        le=100
    )

    overall_score: int = Field(
        0,
        ge=0,
        le=100
    )

    coach_feedback: Optional[str] = None


# ============================================
# CREATE REVIEW
# ============================================

@router.post("")
@router.post("/", include_in_schema=False)
async def create_review(
    body: ReviewCreate,
    db: Session = Depends(get_db)
):
    """Create a coach review."""

    review = Review(
        player_id=body.player_id,
        video_id=body.video_id,
        batting_score=body.batting_score,
        bowling_score=body.bowling_score,
        fielding_score=body.fielding_score,
        overall_score=body.overall_score,
        coach_feedback=(
            body.coach_feedback.strip()
            if body.coach_feedback
            else None
        )
    )

    try:
        db.add(review)
        db.commit()
        db.refresh(review)

    except Exception as e:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to save review: {str(e)}"
        )

    return {
        "status": "success",
        "message": "Review saved successfully",
        "data": serialize_model(review)
    }


# ============================================
# GET ALL REVIEWS
# ============================================

@router.get("")
async def get_reviews(
    player_id: Optional[int] = None,
    video_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Get all reviews with optional filters."""

    query = db.query(Review)

    if player_id is not None:
        query = query.filter(
            Review.player_id == player_id
        )

    if video_id is not None:
        query = query.filter(
            Review.video_id == video_id
        )

    reviews = query.order_by(
        Review.created_at.desc()
    ).all()

    return {
        "status": "success",
        "count": len(reviews),
        "data": [
            serialize_model(review)
            for review in reviews
        ]
    }


# ============================================
# GET REVIEWS FOR PLAYER
# ============================================

@router.get("/player/{player_id}")
async def get_player_reviews(
    player_id: int,
    db: Session = Depends(get_db)
):
    """Get all reviews for a player."""

    reviews = (
        db.query(Review)
        .filter(
            Review.player_id == player_id
        )
        .order_by(
            Review.created_at.desc()
        )
        .all()
    )

    return {
        "status": "success",
        "count": len(reviews),
        "data": [
            serialize_model(review)
            for review in reviews
        ]
    }


# ============================================
# GET REVIEWS FOR VIDEO
# ============================================

@router.get("/video/{video_id}")
async def get_video_reviews(
    video_id: int,
    db: Session = Depends(get_db)
):
    """Get all reviews for a video."""

    reviews = (
        db.query(Review)
        .filter(
            Review.video_id == video_id
        )
        .order_by(
            Review.created_at.desc()
        )
        .all()
    )

    return {
        "status": "success",
        "count": len(reviews),
        "data": [
            serialize_model(review)
            for review in reviews
        ]
    }


# ============================================
# GET SINGLE REVIEW
# ============================================

@router.get("/detail/{review_id}")
async def get_review(
    review_id: int,
    db: Session = Depends(get_db)
):
    """Get one review by ID."""

    review = (
        db.query(Review)
        .filter(
            Review.id == review_id
        )
        .first()
    )

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    return {
        "status": "success",
        "data": serialize_model(review)
    }


# ============================================
# DELETE REVIEW
# ============================================

@router.delete("/{review_id}")
async def delete_review(
    review_id: int,
    db: Session = Depends(get_db)
):
    """Delete a review."""

    review = (
        db.query(Review)
        .filter(
            Review.id == review_id
        )
        .first()
    )

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    try:
        db.delete(review)
        db.commit()

    except Exception as e:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete review: {str(e)}"
        )

    return {
        "status": "success",
        "message": "Review deleted successfully",
        "review_id": review_id
    }