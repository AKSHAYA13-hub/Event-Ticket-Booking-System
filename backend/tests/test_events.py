import pytest

from tests.conftest import event_payload, future


def create(client, headers, **overrides):
    return client.post("/api/events", json=event_payload(**overrides), headers=headers)


def test_admin_creates_an_event(client, admin_headers):
    response = create(client, admin_headers, code=" rock-1 ")

    assert response.status_code == 201
    assert response.json()["code"] == "ROCK-1"
    assert response.json()["id"] == 1


@pytest.mark.parametrize("method,path,body", [
    ("post", "/api/events", event_payload()),
    ("put", "/api/events/1", {"name": "x"}),
    ("delete", "/api/events/1", None),
    ("post", "/api/events/1/add-seats", {"seats": 5}),
])
def test_only_admins_can_change_events(client, user_headers, method, path, body):
    kwargs = {"json": body} if body else {}

    assert client.request(method, path, **kwargs).status_code == 401
    assert client.request(method, path, headers=user_headers, **kwargs).status_code == 403


def test_reading_events_requires_login(client):
    for path in ("/api/events", "/api/events/search", "/api/events/1"):
        assert client.get(path).status_code == 401


@pytest.mark.parametrize("bad", [
    {"code": " "}, {"name": ""}, {"ticket_price": -1}, {"seats_available": -1},
    {"seats_available": 2.5}, {"date_time": "2030-01-01T10:00:00"},  # no timezone
    {"date_time": future(-1)},
])
def test_invalid_events_are_rejected(client, admin_headers, bad):
    assert create(client, admin_headers, **bad).status_code == 422


def test_event_codes_are_unique_on_create_and_update(client, admin_headers):
    create(client, admin_headers)
    second = create(client, admin_headers, code="OTHER").json()

    duplicate = create(client, admin_headers, code="rock-1")
    renamed = client.put(f"/api/events/{second['id']}", json={"code": "ROCK-1"}, headers=admin_headers)

    assert duplicate.status_code == renamed.status_code == 409
    assert "ROCK-1" in duplicate.json()["detail"]


def test_update_changes_only_the_sent_fields(client, admin_headers):
    create(client, admin_headers)

    response = client.put("/api/events/1", json={"name": "New name", "code": "ROCK-1"}, headers=admin_headers)

    assert response.json()["name"] == "New name"
    assert response.json()["seats_available"] == 10


def test_update_rejects_null_fields(client, admin_headers):
    create(client, admin_headers)

    assert client.put("/api/events/1", json={"name": None}, headers=admin_headers).status_code == 422


def test_add_seats_increases_availability(client, admin_headers):
    create(client, admin_headers)

    response = client.post("/api/events/1/add-seats", json={"seats": 50}, headers=admin_headers)

    assert response.json()["seats_available"] == 60


@pytest.mark.parametrize("seats", [0, -5, 1.5, "10"])
def test_add_seats_needs_a_positive_whole_number(client, admin_headers, seats):
    create(client, admin_headers)

    assert client.post("/api/events/1/add-seats", json={"seats": seats}, headers=admin_headers).status_code == 422


def test_delete_removes_the_event(client, admin_headers):
    create(client, admin_headers)

    assert client.delete("/api/events/1", headers=admin_headers).status_code == 204
    assert client.get("/api/events/1", headers=admin_headers).status_code == 404


def test_missing_event_is_404(client, admin_headers):
    assert client.put("/api/events/9", json={"name": "x"}, headers=admin_headers).status_code == 404
    assert client.delete("/api/events/9", headers=admin_headers).status_code == 404
    assert client.post("/api/events/9/add-seats", json={"seats": 1}, headers=admin_headers).status_code == 404


def test_list_shows_upcoming_events_soonest_first(client, admin_headers, user_headers, db_session):
    create(client, admin_headers, code="LATER", date_time=future(20))
    create(client, admin_headers, code="SOON", date_time=future(2))
    create(client, admin_headers, code="GONE")
    make_past(db_session, "GONE")

    codes = [e["code"] for e in client.get("/api/events", headers=user_headers).json()]

    assert codes == ["SOON", "LATER"]


def test_only_admins_see_past_events(client, admin_headers, user_headers, db_session):
    create(client, admin_headers, code="GONE")
    make_past(db_session, "GONE")

    assert len(client.get("/api/events?include_past=true", headers=admin_headers).json()) == 1
    assert client.get("/api/events?include_past=true", headers=user_headers).json() == []


@pytest.mark.parametrize("query,expected", [
    ({"name": "rock"}, ["ROCK-1"]),
    ({"venue": "hall"}, ["TECH-1"]),
    ({"category": "Conference"}, ["TECH-1"]),
    ({"min_price": 600}, ["TECH-1"]),
    ({"max_price": 600}, ["ROCK-1"]),
    ({"date_from": future(15)}, ["TECH-1"]),
    ({"date_to": future(15)}, ["ROCK-1"]),
    ({"name": "%"}, []),
    ({}, ["ROCK-1", "TECH-1"]),
])
def test_search_filters(client, admin_headers, query, expected):
    create(client, admin_headers)
    create(client, admin_headers, code="TECH-1", name="Tech Summit", venue="Expo Hall",
           category="conference", ticket_price=900, date_time=future(20))

    response = client.get("/api/events/search", params=query, headers=admin_headers)

    assert [e["code"] for e in response.json()] == expected


@pytest.mark.parametrize("query", [
    {"min_price": 10, "max_price": 5}, {"date_from": future(5), "date_to": future(1)},
])
def test_search_rejects_reversed_ranges(client, user_headers, query):
    assert client.get("/api/events/search", params=query, headers=user_headers).status_code == 422


def make_past(db_session, code):
    from datetime import datetime, timedelta, timezone

    from app.models import Event

    event = db_session.query(Event).filter_by(code=code).one()
    event.date_time = datetime.now(timezone.utc) - timedelta(hours=1)
    db_session.commit()
