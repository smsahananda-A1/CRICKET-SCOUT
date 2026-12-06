"""Configuration settings."""

from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB = BASE_DIR / "cricket_scout.db"


class Settings(BaseSettings):
    """Application settings."""

    app_name: str = "Cricket Talent Scout"
    app_version: str = "0.1.0"
    debug: bool = True
    environment: str = "development"

    database_url: str = f"sqlite:///{DEFAULT_DB.as_posix()}"

    secret_key: str = "your-super-secret-key-change-this"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    max_video_size: int = 500
    allowed_video_formats: List[str] = [
        "mp4",
        "mov",
        "avi",
        "webm",
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()