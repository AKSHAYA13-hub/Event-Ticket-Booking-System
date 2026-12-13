import os
from datetime import datetime, timedelta, timezone

# Must be set before the app is imported, because settings load at import time.
os.environ["SECRET_KEY"] = "test-only-secret-key-that-is-long-enough-123"
os.environ["DATABASE_URL"] = "sqlite://"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import models
from app.database import Base, build_engine, get_db
from app.main import app


@pytest.fixture
def db_session():
    """A throwaway SQLite database, created fresh for every test."""
    engine = build_engine("sqlite://", poolclass=StaticPool)
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine, autoflush=False)()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture
def client(db_session):
    """Test client whose requests use the throwaway database."""
    app.dependency_overrides[get_db] = lambda: db_session
    yield TestClient(app)
    app.dependency_overrides.clear()


def _auth_headers(client, email):
    user = {"name": "Test", "email": email, "password": "password123"}
    client.post("/api/auth/register", json=user)
    token = client.post("/api/auth/login", json=user).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def user_headers(client):
    return _auth_headers(client, "user@example.com")


@pytest.fixture
def other_headers(client):
    return _auth_headers(client, "other@example.com")


@pytest.fixture
def admin_headers(client, db_session):
    headers = _auth_headers(client, "admin@example.com")
    admin = db_session.query(models.User).filter_by(email="admin@example.com").one()
    admin.is_admin = True
    db_session.commit()
    return headers


def future(days=10):
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def event_payload(**overrides):
    payload = {
        "code": "ROCK-1", "name": "Rock Night", "venue": "City Arena", "category": "concert",
        "date_time": future(), "ticket_price": 500, "seats_available": 10,
    }
    return payload | overrides
