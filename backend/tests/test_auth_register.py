from app import models

USER = {"name": "Asha", "email": "Asha@Example.com", "password": "password123"}


def test_register_creates_a_non_admin_user_without_exposing_the_password(client, db_session):
    response = client.post("/api/auth/register", json=USER | {"is_admin": True})

    assert response.status_code == 201
    assert response.json() == {"id": 1, "name": "Asha", "email": "asha@example.com", "is_admin": False}
    assert db_session.get(models.User, 1).hashed_password != USER["password"]


def test_duplicate_email_is_rejected_regardless_of_case(client):
    client.post("/api/auth/register", json=USER)

    response = client.post("/api/auth/register", json=USER | {"email": "asha@example.com"})

    assert response.status_code == 409


def test_invalid_registration_data_is_rejected(client):
    for bad in ({"email": "not-an-email"}, {"password": "short"}, {"name": "   "}, {"password": "é" * 40}):
        assert client.post("/api/auth/register", json=USER | bad).status_code == 422, bad


def test_me_returns_the_current_user(client, user_headers):
    assert client.get("/api/auth/me", headers=user_headers).json()["email"] == "user@example.com"


def test_me_rejects_missing_and_forged_tokens(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer nonsense"}).status_code == 401
