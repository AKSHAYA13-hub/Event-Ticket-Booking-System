def test_auth_routes_are_registered(client):
    paths = client.get("/openapi.json").json()["paths"]

    assert "/api/auth/register" in paths
    assert "/api/auth/login" in paths