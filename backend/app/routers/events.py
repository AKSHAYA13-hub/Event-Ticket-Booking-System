from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.dependencies import get_current_user, get_event_service, require_admin
from app.models import User
from app.schemas.event import AddSeats, EventCreate, EventFilters, EventRead, EventUpdate
from app.services.event_service import EventService

# Every event endpoint needs a logged-in user; changes also need an admin.
router = APIRouter(prefix="/api/events", tags=["events"], dependencies=[Depends(get_current_user)])
admin_only = [Depends(require_admin)]


@router.get("", response_model=list[EventRead])
def list_upcoming(
    include_past: bool = False,
    user: User = Depends(get_current_user),
    service: EventService = Depends(get_event_service),
):
    return service.find(EventFilters(), include_past=include_past and user.is_admin)


@router.get("/search", response_model=list[EventRead])
def search(filters: Annotated[EventFilters, Query()], service: EventService = Depends(get_event_service)):
    return service.find(filters)


@router.get("/{event_id}", response_model=EventRead)
def get_event(event_id: int, service: EventService = Depends(get_event_service)):
    return service.get(event_id)


@router.post("", response_model=EventRead, status_code=status.HTTP_201_CREATED, dependencies=admin_only)
def create_event(data: EventCreate, service: EventService = Depends(get_event_service)):
    return service.create(data)


@router.put("/{event_id}", response_model=EventRead, dependencies=admin_only)
def update_event(event_id: int, data: EventUpdate, service: EventService = Depends(get_event_service)):
    return service.update(event_id, data)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin_only)
def delete_event(event_id: int, service: EventService = Depends(get_event_service)):
    service.delete(event_id)


@router.post("/{event_id}/add-seats", response_model=EventRead, dependencies=admin_only)
def add_seats(event_id: int, data: AddSeats, service: EventService = Depends(get_event_service)):
    return service.add_seats(event_id, data.seats)
