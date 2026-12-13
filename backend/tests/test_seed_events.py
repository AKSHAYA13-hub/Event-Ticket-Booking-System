from datetime import datetime, timedelta, timezone

from app.models import Event
from app.seed_events import SAMPLE_EVENTS, seed_events

from .conftest import event_payload


def test_seeds_every_sample_event_with_future_dates(db_session):
    created, skipped = seed_events(db_session)

    events = db_session.query(Event).all()
    assert len(created) == len(SAMPLE_EVENTS) == len(events) and skipped == []
    assert len({e.code for e in events}) == len(events)
    assert all(e.date_time > datetime.now(timezone.utc) for e in events)
    assert all(e.seats_available > 0 and e.ticket_price > 0 for e in events)


def test_running_twice_adds_no_duplicates(db_session):
    seed_events(db_session)
    created, skipped = seed_events(db_session)

    assert created == [] and len(skipped) == len(SAMPLE_EVENTS)
    assert db_session.query(Event).count() == len(SAMPLE_EVENTS)


def test_existing_events_and_bookings_are_untouched(db_session):
    mine = Event(**event_payload(code="HMF-2027", name="My own event", date_time=datetime.now(timezone.utc) + timedelta(days=3)))
    db_session.add(mine)
    db_session.commit()

    created, skipped = seed_events(db_session)

    assert "HMF-2027" in skipped and "HMF-2027" not in created
    db_session.refresh(mine)
    assert mine.name == "My own event" and mine.seats_available == 10


def test_past_dates_move_forward_to_the_future(db_session):
    later = datetime(2029, 6, 1, tzinfo=timezone.utc)

    seed_events(db_session, now=later)

    assert all(e.date_time > later for e in db_session.query(Event).all())


def test_seeded_events_appear_in_the_api_and_can_be_booked(client, db_session, user_headers):
    seed_events(db_session)

    listed = client.get("/api/events", headers=user_headers).json()
    assert len(listed) == len(SAMPLE_EVENTS)
    found = client.get("/api/events/search", params={"name": "cricket"}, headers=user_headers).json()
    assert [e["code"] for e in found] == ["HPC-2027"]

    booked = client.post(f"/api/events/{found[0]['id']}/book", json={"tickets": 2}, headers=user_headers)
    assert booked.status_code == 201
    assert client.get(f"/api/events/{found[0]['id']}", headers=user_headers).json()["seats_available"] == 4998
