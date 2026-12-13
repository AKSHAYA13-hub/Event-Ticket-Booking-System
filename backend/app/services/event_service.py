from sqlalchemy.exc import IntegrityError

from app.core.exceptions import ConflictError, NotFoundError
from app.models import Event
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreate, EventFilters, EventUpdate


class EventService:
    def __init__(self, events: EventRepository):
        self.events = events

    def get(self, event_id: int) -> Event:
        event = self.events.get(event_id)
        if event is None:
            raise NotFoundError("Event not found")
        return event

    def find(self, filters: EventFilters, include_past: bool = False) -> list[Event]:
        return self.events.find(filters, include_past)

    def create(self, data: EventCreate) -> Event:
        self._ensure_code_is_free(data.code)
        event = Event(**data.model_dump())
        self.events.db.add(event)
        return self._save(event)

    def update(self, event_id: int, data: EventUpdate) -> Event:
        event = self.get(event_id)
        changes = data.model_dump(exclude_unset=True)
        if "code" in changes and changes["code"] != event.code:
            self._ensure_code_is_free(changes["code"])
        for field, value in changes.items():
            setattr(event, field, value)
        return self._save(event)

    def add_seats(self, event_id: int, seats: int) -> Event:
        event = self.get(event_id)
        self.events.change_seats(event_id, seats)
        return self._save(event)

    def delete(self, event_id: int) -> None:
        event = self.get(event_id)
        if self.events.has_bookings(event_id):
            raise ConflictError("Events with booking history cannot be deleted")
        self.events.db.delete(event)
        self.events.db.commit()

    def _ensure_code_is_free(self, code: str) -> None:
        if self.events.get_by_code(code):
            raise ConflictError(f"Event code '{code}' already exists")

    def _save(self, event: Event) -> Event:
        try:
            self.events.db.commit()
        except IntegrityError:  # a simultaneous request took the code first
            self.events.db.rollback()
            raise ConflictError("Event code already exists")
        self.events.db.refresh(event)
        return event
