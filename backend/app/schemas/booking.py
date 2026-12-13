from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StrictInt

from app.schemas.event import MAX_SEATS, EventRead


class BookingCreate(BaseModel):
    tickets: Annotated[StrictInt, Field(ge=1, le=MAX_SEATS)]


class BookingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: float
    booked_at: datetime
    status: str
    can_cancel: bool
    event: EventRead
