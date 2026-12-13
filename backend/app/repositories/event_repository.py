from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.database import utc_now
from app.models import Booking, Event
from app.schemas.event import EventFilters


class EventRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, event_id: int) -> Event | None:
        return self.db.get(Event, event_id)

    def get_by_code(self, code: str) -> Event | None:
        return self.db.scalar(select(Event).where(Event.code == code))

    def find(self, filters: EventFilters, include_past: bool = False) -> list[Event]:
        query = select(Event).order_by(Event.date_time, Event.id)
        if not include_past:
            query = query.where(Event.date_time > utc_now())
        if filters.name:
            query = query.where(Event.name.icontains(filters.name, autoescape=True))
        if filters.venue:
            query = query.where(Event.venue.icontains(filters.venue, autoescape=True))
        if filters.category:
            query = query.where(func.lower(Event.category) == filters.category.lower())
        if filters.date_from:
            query = query.where(Event.date_time >= filters.date_from)
        if filters.date_to:
            query = query.where(Event.date_time <= filters.date_to)
        if filters.min_price is not None:
            query = query.where(Event.ticket_price >= filters.min_price)
        if filters.max_price is not None:
            query = query.where(Event.ticket_price <= filters.max_price)
        return list(self.db.scalars(query))

    def has_bookings(self, event_id: int) -> bool:
        return self.db.scalar(select(Booking.id).where(Booking.event_id == event_id).limit(1)) is not None

    def change_seats(self, event_id: int, delta: int) -> None:
        """Atomic in SQL, so simultaneous changes cannot overwrite each other. Caller commits."""
        self.db.execute(
            update(Event).where(Event.id == event_id).values(seats_available=Event.seats_available + delta)
        )

    def reserve_seats(self, event_id: int, tickets: int) -> float | None:
        """Takes seats only if enough remain and the event has not started.

        The check and the decrement are one SQL statement, so two requests can never
        both take the last seat. Returns the ticket price, or None. Caller commits.
        """
        return self.db.execute(
            update(Event)
            .where(Event.id == event_id, Event.seats_available >= tickets, Event.date_time > utc_now())
            .values(seats_available=Event.seats_available - tickets)
            .returning(Event.ticket_price)
        ).scalar_one_or_none()
