from decimal import Decimal

from app.core.exceptions import ConflictError, ForbiddenError, NotFoundError
from app.database import utc_now
from app.models import Booking, User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository


class BookingService:
    def __init__(self, bookings: BookingRepository, events: EventRepository):
        self.bookings = bookings
        self.events = events

    def book(self, user: User, event_id: int, tickets: int) -> Booking:
        price = self.events.reserve_seats(event_id, tickets)
        if price is None:
            self._reject_booking(event_id)
        total = round(Decimal(str(price)) * tickets, 2)
        booking = Booking(user_id=user.id, event_id=event_id, tickets=tickets, total_price=float(total))
        self.bookings.db.add(booking)
        self.bookings.db.commit()  # seat decrement and booking record are saved together
        return booking

    def list_for_user(self, user: User) -> list[Booking]:
        return self.bookings.list_for_user(user.id)

    def cancel(self, user: User, booking_id: int) -> Booking:
        booking = self.bookings.get(booking_id)
        if booking is None:
            raise NotFoundError("Booking not found")
        if booking.user_id != user.id:
            raise ForbiddenError("You can only cancel your own bookings")
        if booking.event.date_time <= utc_now():
            raise ConflictError("This event has already started, so the booking cannot be cancelled")
        if not self.bookings.mark_cancelled(booking_id):
            raise ConflictError("This booking is already cancelled")
        self.events.change_seats(booking.event_id, booking.tickets)
        self.bookings.db.commit()
        self.bookings.db.refresh(booking)
        return booking

    def _reject_booking(self, event_id: int) -> None:
        """Explains why the reservation failed."""
        self.events.db.rollback()
        event = self.events.get(event_id)
        if event is None:
            raise NotFoundError("Event not found")
        if event.date_time <= utc_now():
            raise ConflictError("This event has already started and cannot be booked")
        raise ConflictError(f"Not enough seats. Seats available: {event.seats_available}")
