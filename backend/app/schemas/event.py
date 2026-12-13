from datetime import datetime, timezone
from typing import Annotated

from pydantic import AfterValidator, AwareDatetime, BaseModel, ConfigDict, Field, StrictInt, StringConstraints, model_validator

MAX_SEATS = 1_000_000


def _in_the_future(value: datetime) -> datetime:
    if value <= datetime.now(timezone.utc):
        raise ValueError("Event date and time must be in the future")
    return value


def _text(max_length: int):
    return Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=max_length)]


Code = Annotated[str, StringConstraints(strip_whitespace=True, to_upper=True, min_length=1, max_length=50)]
Price = Annotated[float, Field(ge=0, le=10_000_000, allow_inf_nan=False)]
Seats = Annotated[StrictInt, Field(ge=0, le=MAX_SEATS)]


class EventCreate(BaseModel):
    code: Code
    name: _text(200)
    venue: _text(200)
    category: _text(50)
    date_time: Annotated[AwareDatetime, AfterValidator(_in_the_future)]
    ticket_price: Price
    seats_available: Seats


class EventUpdate(BaseModel):
    """Partial update: only the fields that are sent are changed."""

    code: Code = None
    name: _text(200) = None
    venue: _text(200) = None
    category: _text(50) = None
    date_time: Annotated[AwareDatetime, AfterValidator(_in_the_future)] = None
    ticket_price: Price = None
    seats_available: Seats = None


class AddSeats(BaseModel):
    seats: Annotated[StrictInt, Field(ge=1, le=MAX_SEATS)]


class EventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    date_time: datetime
    ticket_price: float
    seats_available: int


class EventFilters(BaseModel):
    name: str | None = None
    venue: str | None = None
    category: str | None = None
    date_from: AwareDatetime | None = None
    date_to: AwareDatetime | None = None
    min_price: Annotated[float | None, Field(ge=0)] = None
    max_price: Annotated[float | None, Field(ge=0)] = None

    @model_validator(mode="after")
    def ranges_are_ordered(self):
        if None not in (self.min_price, self.max_price) and self.min_price > self.max_price:
            raise ValueError("min_price cannot be greater than max_price")
        if None not in (self.date_from, self.date_to) and self.date_from > self.date_to:
            raise ValueError("date_from cannot be after date_to")
        return self
