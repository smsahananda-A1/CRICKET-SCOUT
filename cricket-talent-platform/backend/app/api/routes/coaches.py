"""Coach API endpoints"""

import uuid
from datetime import datetime
from typing import Optional

import bcrypt
from fastapi import APIRouter, Depends, Form, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.coach import Coach

router = APIRouter(
    prefix="/api/coaches",
    tags=["Coaches"],
)


def coach_public(coach: Coach) -> dict:
    """Coach data WITHOUT the password."""
    return {
        "id": coach.id,
        "coach_id": coach.coach_id,
        "name": coach.name,
        "email": coach.email,
        "phone": coach.phone,
        "academy": coach.academy,
        "experience": coach.experience,
        "created_at": coach.created_at.isoformat() if coach.created_at else None,
    }


def generate_coach_id(db: Session) -> str:
    year = datetime.now().strftime("%Y")
    while True:
        cid = f"COACH-{year}-{uuid.uuid4().hex[:6].upper()}"
        if not db.query(Coach).filter(Coach.coach_id == cid).first():
            return cid


@router.post("/register")
async def register_coach(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    phone: Optional[str] = Form(None),
    academy: Optional[str] = Form(None),
    experience: Optional[str] = Form(None),   # string because the form sends "" when empty
    db: Session = Depends(get_db),
):
    email = email.strip().lower()

    if len(password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

    if db.query(Coach).filter(Coach.email == email).first():
        raise HTTPException(status_code=400, detail="A coach with this email already exists")

    try:
        years = int(experience) if experience not in (None, "") else None
    except ValueError:
        raise HTTPException(status_code=400, detail="Experience must be a number")

    coach = Coach(
        coach_id=generate_coach_id(db),
        name=name.strip(),
        email=email,
        password=bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode(),
        phone=(phone or "").strip() or None,
        academy=(academy or "").strip() or None,
        experience=years,
    )

    db.add(coach)
    db.commit()
    db.refresh(coach)

    return {
        "status": "success",
        "message": "Coach registered successfully",
        "data": coach_public(coach),
    }


@router.get("")
async def get_all_coaches(db: Session = Depends(get_db)):
    coaches = db.query(Coach).order_by(Coach.created_at.desc()).all()
    return {
        "status": "success",
        "count": len(coaches),
        "data": [coach_public(c) for c in coaches],
    }


@router.get("/{coach_id}")
async def get_coach(coach_id: int, db: Session = Depends(get_db)):
    coach = db.query(Coach).filter(Coach.id == coach_id).first()
    if not coach:
        raise HTTPException(status_code=404, detail="Coach not found")
    return {"status": "success", "data": coach_public(coach)}