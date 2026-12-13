"""Write backend/.env with a random secret key:  python -m app.init_env

Does not import the settings, because they cannot load until the key exists.
"""
import secrets
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]


def init_env(path: Path = BACKEND_DIR / ".env") -> bool:
    if path.exists() and path.stat().st_size > 0:
        return False
    path.write_text(f"SECRET_KEY={secrets.token_urlsafe(48)}\n", encoding="utf-8")
    return True


if __name__ == "__main__":
    print("Created backend/.env" if init_env() else "backend/.env already has content; left unchanged")
