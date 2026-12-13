from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy.orm import sessionmaker

from app.core.exceptions import ConflictError
from app.database import Base, build_engine
from app.models import Booking, Event, User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.services.booking_service import BookingService
from tests.conftest import event_payload


@pytest.fixture
def event(client, admin_headers):
    return client.post("/api/events", json=event_payload(), headers=admin_headers).json()


def book(client, headers, tickets=2, event_id=1):
    return client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)


def seats_left(client, headers):
    return client.get("/api/events/1", headers=headers).json()["seats_available"]


def start_event(db_session):
    db_session.get(Event, 1).date_time = datetime.now(timezone.utc) - timedelta(minutes=1)
    db_session.commit()


def test_booking_stores_a_complete_record_and_takes_seats(client, event, user_headers):
    response = book(client, user_headers, 3)

    body = response.json()
    assert response.status_code == 201
    assert (body["tickets"], body["total_price"], body["status"]) == (3, 1500, "confirmed")
    assert body["event"]["id"] == 1 and body["user_id"] == 2 and body["booked_at"].endswith("Z")
    assert seats_left(client, user_headers) == 7


def test_total_keeps_the_price_paid_at_booking_time(client, event, user_headers, admin_headers):
    book(client, user_headers, 2)
    client.put("/api/events/1", json={"ticket_price": 999}, headers=admin_headers)

    assert client.get("/api/bookings/me", headers=user_headers).json()[0]["total_price"] == 1000


@pytest.mark.parametrize("tickets", [0, -1, 1.5, 2.0, "2", None])
def test_ticket_count_must_be_a_positive_whole_number(client, event, user_headers, tickets):
    assert book(client, user_headers, tickets).status_code == 422
    assert seats_left(client, user_headers) == 10


def test_cannot_book_more_than_available(client, event, user_headers):
    response = book(client, user_headers, 11)

    assert response.status_code == 409
    assert "10" in response.json()["detail"]
    assert seats_left(client, user_headers) == 10


def test_cannot_book_a_started_event(client, event, user_headers, db_session):
    start_event(db_session)

    assert book(client, user_headers).status_code == 409
    assert seats_left(client, user_headers) == 10


def test_booking_a_missing_event_is_404(client, user_headers):
    assert book(client, user_headers, event_id=9).status_code == 404


def test_booking_requires_login(client):
    assert client.post("/api/events/1/book", json={"tickets": 1}).status_code == 401
    assert client.get("/api/bookings/me").status_code == 401
    assert client.post("/api/bookings/1/cancel").status_code == 401


def test_users_see_only_their_own_bookings(client, event, user_headers, other_headers):
    book(client, user_headers)

    assert len(client.get("/api/bookings/me", headers=user_headers).json()) == 1
    assert client.get("/api/bookings/me", headers=other_headers).json() == []


def test_owner_can_cancel_once_and_seats_return(client, event, user_headers):
    book(client, user_headers, 4)

    first = client.post("/api/bookings/1/cancel", headers=user_headers)
    second = client.post("/api/bookings/1/cancel", headers=user_headers)

    assert (first.status_code, first.json()["status"], first.json()["can_cancel"]) == (200, "cancelled", False)
    assert second.status_code == 409
    assert seats_left(client, user_headers) == 10


def test_only_the_owner_can_cancel(client, event, user_headers, other_headers, admin_headers):
    book(client, user_headers)

    for headers in (other_headers, admin_headers):
        assert client.post("/api/bookings/1/cancel", headers=headers).status_code == 403
    assert seats_left(client, user_headers) == 8


def test_cannot_cancel_after_the_event_starts(client, event, user_headers, db_session):
    book(client, user_headers)
    start_event(db_session)

    assert client.post("/api/bookings/1/cancel", headers=user_headers).status_code == 409
    assert client.get("/api/bookings/me", headers=user_headers).json()[0]["can_cancel"] is False
    assert seats_left(client, user_headers) == 8


def test_cancelling_a_missing_booking_is_404(client, user_headers):
    assert client.post("/api/bookings/9/cancel", headers=user_headers).status_code == 404


def test_event_with_bookings_cannot_be_deleted(client, event, user_headers, admin_headers):
    book(client, user_headers)

    assert client.delete("/api/events/1", headers=admin_headers).status_code == 409


# Concurrency: a real database file and one session per thread, like separate requests.

@pytest.fixture
def sessions(tmp_path):
    engine = build_engine(f"sqlite:///{tmp_path / 'race.db'}")
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, autoflush=False)
    with factory() as db:
        db.add(User(name="A", email="a@example.com", hashed_password="x"))
        db.add(Event(code="C", name="N", venue="V", category="c", ticket_price=10, seats_available=5,
                     date_time=datetime.now(timezone.utc) + timedelta(days=1)))
        db.commit()
    yield factory
    engine.dispose()


def run_in_parallel(sessions, action, times):
    def attempt(_):
        with sessions() as db:
            try:
                action(BookingService(BookingRepository(db), EventRepository(db)), db.get(User, 1))
                return True
            except ConflictError:
                return False

    with ThreadPoolExecutor(max_workers=times) as pool:
        return list(pool.map(attempt, range(times)))


def test_simultaneous_bookings_never_oversell(sessions):
    results = run_in_parallel(sessions, lambda service, user: service.book(user, 1, 1), times=20)

    with sessions() as db:
        assert results.count(True) == 5
        assert db.get(Event, 1).seats_available == 0
        assert db.query(Booking).count() == 5


def test_simultaneous_cancellations_restore_seats_once(sessions):
    with sessions() as db:
        BookingService(BookingRepository(db), EventRepository(db)).book(db.get(User, 1), 1, 3)

    results = run_in_parallel(sessions, lambda service, user: service.cancel(user, 1), times=10)

    with sessions() as db:
        assert results.count(True) == 1
        assert db.get(Event, 1).seats_available == 5
