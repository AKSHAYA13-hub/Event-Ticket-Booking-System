from fastapi import APIRouter, Depends, status

from app.dependencies import get_booking_service, get_current_user
from app.models import User
from app.schemas.booking import BookingCreate, BookingRead
from app.services.booking_service import BookingService

router = APIRouter(prefix="/api", tags=["bookings"])


@router.post("/events/{event_id}/book", response_model=BookingRead, status_code=status.HTTP_201_CREATED)
def book_tickets(
    event_id: int,
    data: BookingCreate,
    user: User = Depends(get_current_user),
    service: BookingService = Depends(get_booking_service),
):
    return service.book(user, event_id, data.tickets)


@router.get("/bookings/me", response_model=list[BookingRead])
def my_bookings(user: User = Depends(get_current_user), service: BookingService = Depends(get_booking_service)):
    return service.list_for_user(user)


@router.post("/bookings/{booking_id}/cancel", response_model=BookingRead)
def cancel_booking(
    booking_id: int,
    user: User = Depends(get_current_user),
    service: BookingService = Depends(get_booking_service),
):
    return service.cancel(user, booking_id)
