import os
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from app.init_env import BACKEND_DIR, ensure_secret_key

# APP_ENV_FILE lets tests and deployments point at a different file.
ENV_FILE = Path(os.environ.get("APP_ENV_FILE", BACKEND_DIR / ".env"))


class Settings(BaseSettings):
    """Application settings, loaded from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=ENV_FILE, env_file_encoding="utf-8-sig", extra="ignore")

    database_url: str = f"sqlite:///{(BACKEND_DIR / 'tickets.db').as_posix()}"
    # No default on purpose: a guessable key would let anyone forge tokens.
    # If it is missing, load_settings() generates a random one into backend/.env.
    secret_key: str = Field(min_length=32)
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    # Vite moves to 5174, 5175... when 5173 is busy; any local dev port may call the API.
    cors_origin_regex: str = r"^http://(localhost|127\.0\.0\.1)(:\d+)?$"


def load_settings() -> Settings:
    """Create the settings, first making sure a SECRET_KEY exists.

    Without this, a missing backend/.env made the import fail, uvicorn exited, and the
    browser could only say "Cannot reach the server".
    """
    if not os.environ.get("SECRET_KEY"):
        if ensure_secret_key(ENV_FILE):
            print(f"[config] Created {ENV_FILE} with a new random SECRET_KEY.")
    return Settings()


settings = load_settings()
