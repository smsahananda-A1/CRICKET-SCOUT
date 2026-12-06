from typing import Optional
from pydantic import BaseModel, EmailStr


class PlayerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    age: Optional[int] = None
    location: Optional[str] = None
    playing_role: Optional[str] = None
    batting_style: Optional[str] = None
    bowling_style: Optional[str] = None
    bio: Optional[str] = None


class PlayerUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    age: Optional[int] = None
    location: Optional[str] = None
    playing_role: Optional[str] = None
    batting_style: Optional[str] = None
    bowling_style: Optional[str] = None
    bio: Optional[str] = None


class PlayerResponse(BaseModel):
    id: int
    player_number: int
    player_id: str
    name: str
    email: EmailStr
    phone: Optional[str]
    age: Optional[int]
    location: Optional[str]
    playing_role: Optional[str]
    batting_style: Optional[str]
    bowling_style: Optional[str]
    bio: Optional[str]
    profile_picture: Optional[str]

    class Config:
        from_attributes = True