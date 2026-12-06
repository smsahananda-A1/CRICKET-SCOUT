"""Player API endpoints"""

import uuid
from datetime import datetime, timedelta
from typing import Optional

import bcrypt
import jwt

from fastapi import APIRouter, Depends, Form, HTTPException, Header
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.player import Player


router = APIRouter(
    prefix="/api/players",
    tags=["Players"],
)

SECRET_KEY = "change-this-secret-key"
ALGORITHM = "HS256"
TOKEN_HOURS = 24


# ============================================================
# PLAYER RESPONSE
# ============================================================

def player_public(player: Player) -> dict:
    return {
        "id": player.id,
        "player_number": getattr(player, "player_number", None),
        "player_id": getattr(player, "player_id", None),
        "name": player.name,
        "email": player.email,
        "phone": getattr(player, "phone", None),
        "age": getattr(player, "age", None),
        "location": getattr(player, "location", None),
        "playing_role": getattr(player, "playing_role", None),
        "batting_style": getattr(player, "batting_style", None),
        "bowling_style": getattr(player, "bowling_style", None),
        "batting_score": getattr(player, "batting_score", 0),
        "bowling_score": getattr(player, "bowling_score", 0),
        "fielding_score": getattr(player, "fielding_score", 0),
        "overall_score": getattr(player, "overall_score", 0),
        "bio": getattr(player, "bio", None),
        "profile_picture": getattr(player, "profile_picture", None),
        "is_active": getattr(player, "is_active", True),
        "verified": getattr(player, "verified", False),
        "created_at": (
            player.created_at.isoformat()
            if getattr(player, "created_at", None)
            else None
        ),
        "updated_at": (
            player.updated_at.isoformat()
            if getattr(player, "updated_at", None)
            else None
        ),
    }


# ============================================================
# PASSWORD
# ============================================================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    if not password_hash:
        return False

    try:
        return bcrypt.checkpw(
            password.encode("utf-8"),
            password_hash.encode("utf-8")
        )
    except Exception:
        return False


# ============================================================
# PLAYER ID GENERATION
# ============================================================

def generate_player_number(db: Session) -> int:
    """
    Generate a unique numeric player number.
    Example: 1001, 1002, 1003...
    """

    last_player = (
        db.query(Player)
        .order_by(Player.player_number.desc())
        .first()
    )

    if not last_player or last_player.player_number is None:
        return 1001

    return int(last_player.player_number) + 1


def generate_player_id(db: Session) -> str:
    """
    Generate a unique player ID.
    Example: PLAYER-A1B2C3
    """

    while True:
        player_id = f"PLAYER-{uuid.uuid4().hex[:6].upper()}"

        existing = (
            db.query(Player)
            .filter(Player.player_id == player_id)
            .first()
        )

        if not existing:
            return player_id


# ============================================================
# JWT
# ============================================================

def create_token(player: Player) -> str:
    payload = {
        "sub": str(player.id),
        "type": "player",
        "email": player.email,
        "exp": datetime.utcnow() + timedelta(hours=TOKEN_HOURS),
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def get_current_player(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    if not authorization:
        raise HTTPException(
            status_code=401,
            detail="Authorization token required"
        )

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization header"
        )

    token = authorization.replace("Bearer ", "", 1).strip()

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        if payload.get("type") != "player":
            raise HTTPException(
                status_code=401,
                detail="Invalid player token"
            )

        player_id = payload.get("sub")

        if not player_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        player = (
            db.query(Player)
            .filter(Player.id == int(player_id))
            .first()
        )

        if not player:
            raise HTTPException(
                status_code=404,
                detail="Player not found"
            )

        return player

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Token expired"
        )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )


# ============================================================
# REGISTER PLAYER
# ============================================================

@router.post("/register")
async def register_player(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    phone: Optional[str] = Form(None),
    age: Optional[int] = Form(None),
    location: Optional[str] = Form(None),
    playing_role: Optional[str] = Form(None),
    batting_style: Optional[str] = Form(None),
    bowling_style: Optional[str] = Form(None),
    db: Session = Depends(get_db),
):

    name = name.strip()
    email = email.strip().lower()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name is required"
        )

    if not email:
        raise HTTPException(
            status_code=400,
            detail="Email is required"
        )

    if len(password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 6 characters"
        )

    # Check duplicate email
    existing_player = (
        db.query(Player)
        .filter(func.lower(Player.email) == email)
        .first()
    )

    if existing_player:
        raise HTTPException(
            status_code=400,
            detail="A player with this email already exists"
        )

    # Generate required IDs
    player_number = generate_player_number(db)
    player_id = generate_player_id(db)

    # Create player
    player = Player(
        player_number=player_number,
        player_id=player_id,
        name=name,
        email=email,
        password_hash=hash_password(password),
        phone=(phone or "").strip() or None,
        age=age,
        location=(location or "").strip() or None,
        playing_role=(playing_role or "").strip() or None,
        batting_style=(batting_style or "").strip() or None,
        bowling_style=(bowling_style or "").strip() or None,
    )

    # Default values
    if hasattr(player, "batting_score"):
        player.batting_score = 0

    if hasattr(player, "bowling_score"):
        player.bowling_score = 0

    if hasattr(player, "fielding_score"):
        player.fielding_score = 0

    if hasattr(player, "overall_score"):
        player.overall_score = 0

    if hasattr(player, "is_active"):
        player.is_active = True

    if hasattr(player, "verified"):
        player.verified = False

    try:
        db.add(player)
        db.commit()
        db.refresh(player)

    except Exception as e:
        db.rollback()

        print("PLAYER REGISTRATION ERROR:")
        print(repr(e))

        raise HTTPException(
            status_code=500,
            detail=f"Failed to register player: {str(e)}"
        )

    return {
        "status": "success",
        "message": "Player registered successfully",
        "data": player_public(player),
    }


# ============================================================
# LOGIN
# ============================================================

class PlayerLogin(BaseModel):
    email: str
    password: str


@router.post("/login")
async def player_login(
    body: PlayerLogin,
    db: Session = Depends(get_db)
):

    email = body.email.strip().lower()

    player = (
        db.query(Player)
        .filter(func.lower(Player.email) == email)
        .first()
    )

    if not player:
        raise HTTPException(
            status_code=401,
            detail="Wrong email or password"
        )

    stored_password = getattr(
        player,
        "password_hash",
        None
    )

    if not verify_password(
        body.password,
        stored_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Wrong email or password"
        )

    if hasattr(player, "is_active") and not player.is_active:
        raise HTTPException(
            status_code=403,
            detail="Player account is inactive"
        )

    token = create_token(player)

    return {
        "status": "success",
        "message": "Login successful",
        "token": token,
        "player": player_public(player),
    }


# ============================================================
# GET ALL PLAYERS
# ============================================================

@router.get("")
async def get_all_players(
    db: Session = Depends(get_db)
):

    players = (
        db.query(Player)
        .order_by(Player.id.desc())
        .all()
    )

    return {
        "status": "success",
        "count": len(players),
        "data": [
            player_public(player)
            for player in players
        ],
    }


# ============================================================
# CURRENT PLAYER PROFILE
# ============================================================

@router.get("/me/profile")
async def get_my_profile(
    player: Player = Depends(get_current_player)
):

    return {
        "status": "success",
        "data": player_public(player)
    }


# ============================================================
# GET PLAYER BY ID
# ============================================================

@router.get("/{player_id}")
async def get_player(
    player_id: int,
    db: Session = Depends(get_db)
):

    player = (
        db.query(Player)
        .filter(Player.id == player_id)
        .first()
    )

    if not player:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return {
        "status": "success",
        "data": player_public(player)
    }