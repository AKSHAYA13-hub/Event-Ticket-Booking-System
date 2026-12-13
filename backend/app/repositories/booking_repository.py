from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models import Booking
from app.models.booking import CANCELLED, CONFIRMED


class BookingRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, booking_id: int) -> Booking | None:
        return self.db.get(Booking, booking_id)

    def list_for_user(self, user_id: int) -> list[Booking]:
        query = select(Booking).where(Booking.user_id == user_id)
        return list(self.db.scalars(query.order_by(Booking.booked_at.desc(), Booking.id.desc())))

    def mark_cancelled(self, booking_id: int) -> bool:
        """Succeeds for exactly one caller, even if several try at once. Caller commits."""
        result = self.db.execute(
            update(Booking)
            .where(Booking.id == booking_id, Booking.status == CONFIRMED)
            .values(status=CANCELLED)
        )
        return result.rowcount == 1
