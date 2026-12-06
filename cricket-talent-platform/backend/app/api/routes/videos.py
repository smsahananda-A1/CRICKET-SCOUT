"""Video API endpoints"""

import os
import uuid
from pathlib import Path
from app.api.routes.players import get_current_player

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
)
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.video import Video
from app.models.player import Player
from app.utils import serialize_model


router = APIRouter(
    prefix="/api/videos",
    tags=["Videos"],
)


# ============================================
# VIDEO STORAGE
# ============================================

VIDEO_DIR = Path("uploads/videos")
VIDEO_DIR.mkdir(parents=True, exist_ok=True)


# ============================================
# GET ALL VIDEOS
# ============================================

@router.get("")
async def get_all_videos(
    db: Session = Depends(get_db),
):
    """Get all videos with player information."""

    videos = (
        db.query(Video)
        .order_by(Video.id.desc())
        .all()
    )

    data = []

    for video in videos:

        player = (
            db.query(Player)
            .filter(Player.id == video.player_id)
            .first()
        )

        video_data = serialize_model(video)

        if player:
            video_data["player_id"] = player.id
            video_data["player_uid"] = player.player_id
            video_data["player_number"] = player.player_number
            video_data["player_name"] = player.name
            video_data["player_age"] = player.age
            video_data["player_location"] = player.location
            video_data["playing_role"] = player.playing_role

        data.append(video_data)

    return {
        "status": "success",
        "count": len(data),
        "data": data,
    }


# ============================================
# SECURE VIDEO UPLOAD
# ============================================

@router.post("/upload")
async def upload_video(
    video_type: str = Form(...),
    file: UploadFile = File(...),
    player: Player = Depends(get_current_player),
    db: Session = Depends(get_db),
):
    """
    Securely upload a cricket video.

    The logged-in player is identified through JWT.
    The client cannot choose another player's ID.
    """

    # ----------------------------------------
    # VALIDATE VIDEO TYPE
    # ----------------------------------------

    video_type = video_type.strip()

    if not video_type:
        raise HTTPException(
            status_code=400,
            detail="Video type is required",
        )

    # ----------------------------------------
    # VALIDATE FILE
    # ----------------------------------------

    original_filename = file.filename or "video.mp4"

    extension = Path(original_filename).suffix.lower()

    allowed_extensions = {
        ".mp4",
        ".mov",
        ".avi",
        ".webm",
    }

    allowed_content_types = {
        "video/mp4",
        "video/quicktime",
        "video/x-msvideo",
        "video/webm",
        "application/octet-stream",
    }

    if (
        extension not in allowed_extensions
        or file.content_type not in allowed_content_types
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported video format. "
                "Please upload MP4, MOV, AVI or WEBM."
            ),
        )

    # ----------------------------------------
    # GENERATE UNIQUE FILE NAME
    # ----------------------------------------

    unique_filename = (
        f"{player.player_id}_"
        f"{uuid.uuid4().hex}"
        f"{extension}"
    )

    file_path = VIDEO_DIR / unique_filename

    # ----------------------------------------
    # SAVE VIDEO FILE
    # ----------------------------------------

    try:
        with open(file_path, "wb") as buffer:
            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                buffer.write(chunk)

    except Exception as e:
        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to save video: {str(e)}",
        )

    finally:
        await file.close()

    # ----------------------------------------
    # GET FILE SIZE
    # ----------------------------------------

    try:
        file_size = os.path.getsize(file_path)

    except OSError as e:
        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail=f"Unable to read uploaded video: {str(e)}",
        )

    # ----------------------------------------
    # SAVE DATABASE RECORD
    # ----------------------------------------

    try:
        new_video = Video(
            player_id=player.id,
            filename=original_filename,
            file_path=str(file_path),
            video_url=(
                f"/api/videos/"
                f"{unique_filename}/stream"
            ),
            file_size=file_size,
            video_type=video_type,
            status="uploaded",
            progress=100.0,
        )

        db.add(new_video)
        db.commit()
        db.refresh(new_video)

    except Exception as e:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to save video information "
                f"to database: {str(e)}"
            ),
        )

    # ----------------------------------------
    # SUCCESS RESPONSE
    # ----------------------------------------

    return {
        "status": "success",
        "message": "Video uploaded successfully",
        "data": {
            "video_id": new_video.id,
            "player_id": player.id,
            "player_uid": player.player_id,
            "player_number": player.player_number,
            "player_name": player.name,
            "filename": new_video.filename,
            "video_type": new_video.video_type,
            "status": new_video.status,
            "progress": new_video.progress,
            "file_size": new_video.file_size,
            "video_url": new_video.video_url,
        },
    }


# ============================================
# GET VIDEO BY DATABASE ID
# ============================================

@router.get("/{video_id}")
async def get_video(
    video_id: int,
    db: Session = Depends(get_db),
):
    """Get a single video with player information."""

    video = (
        db.query(Video)
        .filter(Video.id == video_id)
        .first()
    )

    if not video:
        raise HTTPException(
            status_code=404,
            detail="Video not found",
        )

    player = (
        db.query(Player)
        .filter(Player.id == video.player_id)
        .first()
    )

    video_data = serialize_model(video)

    if player:
        video_data["player_id"] = player.id
        video_data["player_uid"] = player.player_id
        video_data["player_number"] = player.player_number
        video_data["player_name"] = player.name
        video_data["player_age"] = player.age
        video_data["player_location"] = player.location
        video_data["playing_role"] = player.playing_role

    return {
        "status": "success",
        "data": video_data,
    }


# ============================================
# STREAM VIDEO
# ============================================

@router.get("/{filename}/stream")
async def stream_video(
    filename: str,
    db: Session = Depends(get_db),
):
    """Stream an uploaded video."""

    # ----------------------------------------
    # SECURITY: USE ONLY FILE NAME
    # ----------------------------------------

    safe_filename = Path(filename).name

    file_path = VIDEO_DIR / safe_filename

    # ----------------------------------------
    # CHECK DIRECT FILE
    # ----------------------------------------

    if not file_path.exists():

        video = (
            db.query(Video)
            .filter(
                Video.file_path.like(
                    f"%{safe_filename}"
                )
            )
            .first()
        )

        if not video:
            raise HTTPException(
                status_code=404,
                detail="Video not found",
            )

        file_path = Path(video.file_path)

    # ----------------------------------------
    # CHECK FILE EXISTS
    # ----------------------------------------

    if not file_path.exists():

        raise HTTPException(
            status_code=404,
            detail="Video file not found",
        )

    # ----------------------------------------
    # DETERMINE MEDIA TYPE
    # ----------------------------------------

    extension = (
        file_path.suffix.lower()
    )

    media_types = {
        ".mp4": "video/mp4",
        ".mov": "video/quicktime",
        ".avi": "video/x-msvideo",
        ".webm": "video/webm",
    }

    media_type = media_types.get(
        extension,
        "application/octet-stream",
    )

    # ----------------------------------------
    # RETURN VIDEO
    # ----------------------------------------

    return FileResponse(
        path=file_path,
        media_type=media_type,
        filename=file_path.name,
    )



# ============================================
# SECURE DELETE VIDEO
# ============================================

@router.delete("/{video_id}")
async def delete_video(
    video_id: int,
    player: Player = Depends(get_current_player),
    db: Session = Depends(get_db),
):
    """Delete a video only if it belongs to the logged-in player."""

    # Find the requested video
    video = (
        db.query(Video)
        .filter(Video.id == video_id)
        .first()
    )

    if not video:
        raise HTTPException(
            status_code=404,
            detail="Video not found",
        )

    # Check video ownership
    if video.player_id != player.id:
        raise HTTPException(
            status_code=403,
            detail="You can only delete your own videos.",
        )

    # Get physical video file
    file_path = Path(video.file_path)

    # Remove database record
    try:
        db.delete(video)
        db.commit()

    except Exception as e:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete video: {str(e)}",
        )

    # Remove physical file after successful database deletion
    if file_path.exists():
        try:
            file_path.unlink()

        except OSError as e:
            print("VIDEO FILE CLEANUP ERROR:", repr(e))

    return {
        "status": "success",
        "message": "Your cricket reel was deleted successfully.",
        "video_id": video_id,
    }
