from app.core.security import verify_password
from app.create_admin import create_admin
from app.init_env import init_env


def test_create_admin_creates_then_promotes(db_session):
    admin = create_admin(db_session, "Boss", "Boss@Example.com", "password123")
    again = create_admin(db_session, "Boss", "boss@example.com", "ignored-password")

    assert admin.is_admin and admin.id == again.id
    assert verify_password("password123", again.hashed_password)


def test_init_env_writes_a_random_key_and_never_overwrites(tmp_path):
    path = tmp_path / ".env"
    path.write_text("")  # an empty file counts as not configured

    assert init_env(path) is True
    first = path.read_text()
    assert "SECRET_KEY=" in first and "change-me" not in first
    assert init_env(path) is False
    assert path.read_text() == first
