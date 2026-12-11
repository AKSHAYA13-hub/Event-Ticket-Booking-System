from app.core.security import decode_access_token

USER = {"name": "Asha", "email": "asha@example.com", "password": "password123"}


def _register(client):
    return client.post("/api/auth/register", json=USER).json()


def test_login_returns_valid_token(client):
    registered = _register(client)

    response = client.post("/api/auth/login", json={"email": USER["email"], "password": USER["password"]})

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert decode_access_token(body["access_token"])["sub"] == str(registered["id"])


def test_login_with_wrong_password_is_rejected(client):
    _register(client)

    response = client.post("/api/auth/login", json={"email": USER["email"], "password": "wrong-password"})

    assert response.status_code == 401


def test_login_with_unknown_email_is_rejected(client):
    response = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "password123"})

    assert response.status_code == 401