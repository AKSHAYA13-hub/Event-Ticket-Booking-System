"""Create backend/.env with a random SECRET_KEY:  python -m app.init_env

The backend also calls ensure_secret_key() on startup, so a missing .env no longer
stops the server from starting. This module must not import the settings, because
the settings cannot load until the key exists.
"""
import re
import secrets
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
_KEY_LINE = re.compile(r"^\s*SECRET_KEY\s*=\s*\S", re.MULTILINE)


def _new_key_line() -> str:
    return f"SECRET_KEY={secrets.token_urlsafe(48)}\n"


def init_env(path: Path = BACKEND_DIR / ".env") -> bool:
    """Make sure `path` holds a SECRET_KEY. Returns True if the file was written.

    An existing key is never replaced (that would invalidate every issued token).
    Other settings already in the file are kept.
    """
    existing = path.read_text(encoding="utf-8-sig") if path.exists() else ""
    if _KEY_LINE.search(existing):
        return False
    separator = "" if not existing or existing.endswith("\n") else "\n"
    path.write_text(existing + separator + _new_key_line(), encoding="utf-8")
    return True


def ensure_secret_key(path: Path = BACKEND_DIR / ".env") -> bool:
    """Like init_env, but never raises: on a read-only disk the settings report the problem."""
    try:
        return init_env(path)
    except OSError:
        return False


if __name__ == "__main__":
    print("Created backend/.env" if init_env() else "backend/.env already has a SECRET_KEY; left unchanged")
