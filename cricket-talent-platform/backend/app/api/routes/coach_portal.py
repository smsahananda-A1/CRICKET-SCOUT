"""
Coach Portal: coach login, comments on reels, reviews linked to the coach.

ONE file, NEW tables only (coach_portal_reviews, coach_portal_comments,
coach_portal_views). Your existing tables are not changed.

Coaches log in with the email + password they used on your Coach Registration page.
"""

import os
from datetime import datetime, timedelta, timezone
from typing import List, Literal, Optional

import jwt
from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import Column, DateTime, Float, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Session

from app.db.database import Base, get_db

router = APIRouter(prefix="/api/coach-portal", tags=["Coach Portal"])

SECRET_KEY = os.getenv("SECRET_KEY", "change-this-secret-key")
TOKEN_HOURS = 24


# =============================================================================
# NEW TABLES
# =============================================================================

class CoachPortalReview(Base):
    __tablename__ = "coach_portal_reviews"
    __table_args__ = (UniqueConstraint("video_id", "coach_ref", name="uq_cp_review_video_coach"),)

    id = Column(Integer, primary_key=True, index=True)
    video_id = Column(Integer, index=True, nullable=False)
    player_id = Column(Integer, index=True, nullable=True)

    coach_ref = Column(Integer, index=True, nullable=False)   # coaches.id
    coach_name = Column(String(150))
    coach_code = Column(String(60))                            # e.g. the Coach ID shown on registration
    academy = Column(String(200))

    batting_score = Column(Integer, default=0)                 # 0 - 100 (same as your sliders)
    bowling_score = Column(Integer, default=0)
    fielding_score = Column(Integer, default=0)
    overall_score = Column(Integer, default=0)
    coach_feedback = Column(Text)

    # "invite_to_trial", "promising", "needs_work", "not_now"
    verdict = Column(String(30), nullable=True)
    # quick skill tags, comma separated: "Strong cover drive,Good footwork"
    strengths = Column(Text, nullable=True)
    weaknesses = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "video_id": self.video_id,
            "player_id": self.player_id,
            "coach_ref": self.coach_ref,
            "coach_name": self.coach_name,
            "coach_code": self.coach_code,
            "academy": self.academy,
            "batting_score": self.batting_score,
            "bowling_score": self.bowling_score,
            "fielding_score": self.fielding_score,
            "overall_score": self.overall_score,
            "coach_feedback": self.coach_feedback,
            "verdict": self.verdict,
            "strengths": [t for t in (self.strengths or "").split(",") if t],
            "weaknesses": [t for t in (self.weaknesses or "").split(",") if t],
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class CoachPortalComment(Base):
    __tablename__ = "coach_portal_comments"

    id = Column(Integer, primary_key=True, index=True)
    video_id = Column(Integer, index=True, nullable=False)
    coach_ref = Column(Integer, index=True, nullable=False)
    coach_name = Column(String(150))
    academy = Column(String(200))
    text = Column(Text, nullable=False)
    timestamp_sec = Column(Float, nullable=True)               # moment in the reel
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "video_id": self.video_id,
            "coach_ref": self.coach_ref,
            "coach_name": self.coach_name,
            "academy": self.academy,
            "text": self.text,
            "timestamp_sec": self.timestamp_sec,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class CoachPortalView(Base):
    __tablename__ = "coach_portal_views"
    __table_args__ = (UniqueConstraint("video_id", "coach_ref", name="uq_cp_view_video_coach"),)

    id = Column(Integer, primary_key=True, index=True)
    video_id = Column(Integer, index=True, nullable=False)
    coach_ref = Column(Integer, index=True, nullable=False)
    watched_at = Column(DateTime, default=datetime.utcnow)


# =============================================================================
# YOUR EXISTING COACH TABLE (used only for login)
# =============================================================================

def _coach_model():
    try:
        from app.models.coach import Coach  # same pattern as app.models.player / app.models.video
        return Coach
    except ImportError:
        raise HTTPException(
            status_code=500,
            detail="Coach model not found at app/models/coach.py. Change the import in coach_portal.py.",
        )


def _first_attr(obj, names, default=None):
    for n in names:
        if hasattr(obj, n) and getattr(obj, n) not in (None, ""):
            return getattr(obj, n)
    return default


def _check_password(plain: str, stored: str) -> bool:
    """Works whether your registration saved the password hashed (bcrypt) or as plain text."""
    if not stored:
        return False
    if stored.startswith(("$2a$", "$2b$", "$2y$")):
        try:
            import bcrypt
            return bcrypt.checkpw(plain.encode(), stored.encode())
        except Exception:
            return False
    return plain == stored


def _coach_info(coach) -> dict:
    return {
        "id": coach.id,
        "coach_id": _first_attr(coach, ["coach_id", "coach_code", "code"], str(coach.id)),
        "name": _first_attr(coach, ["name", "full_name", "coach_name"], "Coach"),
        "email": _first_attr(coach, ["email"]),
        "academy": _first_attr(coach, ["academy", "academy_name", "organization"]),
    }


# =============================================================================
# LOGIN + "who is calling" check
# =============================================================================

class LoginIn(BaseModel):
    email: str
    password: str


def _make_token(info: dict) -> str:
    payload = {**info, "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_HOURS)}
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


def current_coach(authorization: Optional[str] = Header(None)) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Please log in as a coach")
    try:
        return jwt.decode(authorization.split(" ", 1)[1], SECRET_KEY, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Login expired, please log in again")


@router.post("/login")
async def coach_login(body: LoginIn, db: Session = Depends(get_db)):
    Coach = _coach_model()
    coach = db.query(Coach).filter(func.lower(Coach.email) == body.email.strip().lower()).first()

    stored = _first_attr(coach, ["password", "hashed_password", "password_hash"], "") if coach else ""
    if not coach or not _check_password(body.password, stored):
        raise HTTPException(status_code=401, detail="Wrong email or password")

    info = _coach_info(coach)
    return {"status": "success", "token": _make_token(info), "coach": info}


@router.get("/me")
async def me(coach: dict = Depends(current_coach)):
    return {"status": "success", "coach": coach}


# =============================================================================
# DASHBOARD: status of every reel for this coach
# =============================================================================

@router.get("/status")
async def reels_status(db: Session = Depends(get_db), coach: dict = Depends(current_coach)):
    """{ video_id: {avg_score, review_count, comment_count, my_score, watched} } for every reel."""
    out = {}

    def slot(vid):
        return out.setdefault(str(vid), {
            "avg_score": None, "review_count": 0, "comment_count": 0, "my_score": None, "watched": False,
        })

    for vid, avg, n in (
        db.query(CoachPortalReview.video_id, func.avg(CoachPortalReview.overall_score), func.count(CoachPortalReview.id))
        .group_by(CoachPortalReview.video_id)
    ):
        s = slot(vid)
        s["avg_score"] = round(float(avg)) if avg is not None else None
        s["review_count"] = n

    for vid, n in db.query(CoachPortalComment.video_id, func.count(CoachPortalComment.id)).group_by(CoachPortalComment.video_id):
        slot(vid)["comment_count"] = n

    for vid, score in db.query(CoachPortalReview.video_id, CoachPortalReview.overall_score).filter(
        CoachPortalReview.coach_ref == coach["id"]
    ):
        slot(vid)["my_score"] = score

    for (vid,) in db.query(CoachPortalView.video_id).filter(CoachPortalView.coach_ref == coach["id"]):
        slot(vid)["watched"] = True

    my_reviews = db.query(func.count(CoachPortalReview.id)).filter(CoachPortalReview.coach_ref == coach["id"]).scalar()
    return {"status": "success", "my_review_count": my_reviews or 0, "data": out}


@router.post("/videos/{video_id}/watched")
async def mark_watched(video_id: int, db: Session = Depends(get_db), coach: dict = Depends(current_coach)):
    exists = db.query(CoachPortalView).filter(
        CoachPortalView.video_id == video_id, CoachPortalView.coach_ref == coach["id"]
    ).first()
    if not exists:
        db.add(CoachPortalView(video_id=video_id, coach_ref=coach["id"]))
        db.commit()
    return {"status": "success"}


# =============================================================================
# REVIEW PAGE: reviews + comments for one reel
# =============================================================================

@router.get("/videos/{video_id}/feedback")
async def video_feedback(video_id: int, db: Session = Depends(get_db), coach: dict = Depends(current_coach)):
    reviews = (
        db.query(CoachPortalReview)
        .filter(CoachPortalReview.video_id == video_id)
        .order_by(CoachPortalReview.updated_at.desc())
        .all()
    )
    comments = (
        db.query(CoachPortalComment)
        .filter(CoachPortalComment.video_id == video_id)
        .order_by(CoachPortalComment.created_at.asc())
        .all()
    )
    mine = next((r for r in reviews if r.coach_ref == coach["id"]), None)
    scores = [r.overall_score for r in reviews if r.overall_score is not None]

    return {
        "status": "success",
        "data": {
            "my_review": mine.to_dict() if mine else None,
            "reviews": [r.to_dict() for r in reviews],
            "comments": [c.to_dict() for c in comments],
            "avg_score": round(sum(scores) / len(scores)) if scores else None,
        },
    }


class ReviewIn(BaseModel):
    player_id: Optional[int] = None
    batting_score: int = Field(0, ge=0, le=100)
    bowling_score: int = Field(0, ge=0, le=100)
    fielding_score: int = Field(0, ge=0, le=100)
    overall_score: int = Field(0, ge=0, le=100)
    coach_feedback: Optional[str] = Field(None, max_length=5000)
    verdict: Optional[Literal["invite_to_trial", "promising", "needs_work", "not_now"]] = None
    strengths: List[str] = []
    weaknesses: List[str] = []


@router.put("/videos/{video_id}/review")
async def save_review(video_id: int, body: ReviewIn, db: Session = Depends(get_db), coach: dict = Depends(current_coach)):
    review = db.query(CoachPortalReview).filter(
        CoachPortalReview.video_id == video_id, CoachPortalReview.coach_ref == coach["id"]
    ).first()
    created = review is None
    if created:
        review = CoachPortalReview(video_id=video_id, coach_ref=coach["id"])
        db.add(review)

    review.player_id = body.player_id
    review.coach_name = coach.get("name")
    review.coach_code = coach.get("coach_id")
    review.academy = coach.get("academy")
    review.batting_score = body.batting_score
    review.bowling_score = body.bowling_score
    review.fielding_score = body.fielding_score
    review.overall_score = body.overall_score
    review.coach_feedback = (body.coach_feedback or "").strip() or None
    review.verdict = body.verdict
    review.strengths = ",".join(t.replace(",", " ").strip() for t in body.strengths if t.strip())[:2000] or None
    review.weaknesses = ",".join(t.replace(",", " ").strip() for t in body.weaknesses if t.strip())[:2000] or None

    db.commit()
    db.refresh(review)
    return {"status": "success", "message": "Review saved" if created else "Review updated", "data": review.to_dict()}


class CommentIn(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)
    timestamp_sec: Optional[float] = Field(None, ge=0)


@router.post("/videos/{video_id}/comments")
async def add_comment(video_id: int, body: CommentIn, db: Session = Depends(get_db), coach: dict = Depends(current_coach)):
    comment = CoachPortalComment(
        video_id=video_id,
        coach_ref=coach["id"],
        coach_name=coach.get("name"),
        academy=coach.get("academy"),
        text=body.text.strip(),
        timestamp_sec=body.timestamp_sec,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return {"status": "success", "data": comment.to_dict()}


@router.delete("/comments/{comment_id}")
async def delete_comment(comment_id: int, db: Session = Depends(get_db), coach: dict = Depends(current_coach)):
    comment = db.query(CoachPortalComment).filter(CoachPortalComment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    if comment.coach_ref != coach["id"]:
        raise HTTPException(status_code=403, detail="You can only delete your own comments")
    db.delete(comment)
    db.commit()
    return {"status": "success"}


# =============================================================================
# FOR PLAYERS: see coach feedback on their profile (public, read-only)
# =============================================================================

@router.get("/players/{player_id}/feedback")
async def player_feedback(player_id: int, db: Session = Depends(get_db)):
    reviews = (
        db.query(CoachPortalReview)
        .filter(CoachPortalReview.player_id == player_id)
        .order_by(CoachPortalReview.updated_at.desc())
        .all()
    )
    scores = [r.overall_score for r in reviews if r.overall_score is not None]
    return {
        "status": "success",
        "data": {
            "avg_score": round(sum(scores) / len(scores)) if scores else None,
            "review_count": len(reviews),
            "reviews": [r.to_dict() for r in reviews],
        },
    }