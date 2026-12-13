"""Load realistic sample events into the database:  python -m app.seed_events

Safe to run any number of times:
- An event is inserted only if no event with the same code exists, so re-running never
  duplicates anything and never touches existing events, users or bookings.
- Dates are fixed local (IST) times in 2027. If a date is no longer in the future when the
  script runs, it is moved forward by whole years so every seeded event is bookable.
"""
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models import Event

IST = timezone(timedelta(hours=5, minutes=30), "IST")


@dataclass(frozen=True)
class SampleEvent:
    code: str
    name: str
    category: str
    venue: str
    starts: tuple[int, int, int, int, int]  # year, month, day, hour, minute (IST)
    price: float  # INR
    seats: int


SAMPLE_EVENTS = [
    SampleEvent("HMF-2027", "Hyderabad Music Festival", "Music", "HITEX Exhibition Centre, Madhapur", (2027, 2, 13, 16, 0), 1499, 1200),
    SampleEvent("TSH-2027", "Tech Summit Hyderabad 2027", "Technology", "Hyderabad International Convention Centre, Madhapur", (2027, 3, 4, 9, 30), 2999, 800),
    SampleEvent("SFM-2027", "Startup Founders Meetup", "Business", "T-Hub Phase 2, Raidurg", (2027, 1, 23, 17, 0), 499, 150),
    SampleEvent("LSC-2027", "Live Stand-up Comedy Night", "Entertainment", "Shilpakala Vedika, Madhapur", (2027, 1, 16, 19, 30), 799, 450),
    SampleEvent("HPC-2027", "Hyderabad Premier Cricket Cup", "Sports", "Rajiv Gandhi International Cricket Stadium, Uppal", (2027, 4, 10, 14, 0), 899, 5000),
    SampleEvent("AIML-2027", "AI and Machine Learning Workshop", "Technology", "T-Hub Phase 2, Raidurg", (2027, 2, 6, 10, 0), 1999, 120),
    SampleEvent("CME-2027", "Classical Music Evening", "Music", "Ravindra Bharati, Saifabad", (2027, 1, 30, 18, 30), 600, 500),
    SampleEvent("PMC-2027", "Photography Masterclass", "Workshops", "Sarathi Studios, Jubilee Hills", (2027, 2, 20, 10, 0), 2499, 40),
    SampleEvent("TDF-2027", "Theatre and Drama Festival", "Theatre", "Ravindra Bharati, Saifabad", (2027, 3, 12, 18, 0), 450, 600),
    SampleEvent("ENE-2027", "Entrepreneur Networking Event", "Business", "Novotel Hyderabad Convention Centre, HITEC City", (2027, 2, 27, 18, 30), 999, 250),
    SampleEvent("IMC-2027", "Indie Music Concert", "Music", "Lamakaan, Banjara Hills", (2027, 3, 20, 19, 0), 700, 300),
    SampleEvent("FSB-2027", "Full Stack Development Bootcamp", "Technology", "Cyber Towers, HITEC City", (2027, 3, 27, 9, 30), 4999, 80),
    SampleEvent("HHM-2027", "Hyderabad Half Marathon", "Sports", "People's Plaza, Necklace Road", (2027, 1, 31, 5, 30), 1200, 3000),
    SampleEvent("BBM-2027", "Hyderabadi Biryani Masterclass", "Workshops", "Taj Falaknuma Palace, Engine Bowli", (2027, 2, 14, 11, 0), 3500, 30),
    SampleEvent("KDG-2027", "Kuchipudi Dance Gala", "Theatre", "Shilparamam, Madhapur", (2027, 4, 3, 18, 30), 550, 700),
]


def starts_at(sample: SampleEvent, now: datetime) -> datetime:
    """The sample's start time in UTC, moved forward by whole years while it is not in the future."""
    year, month, day, hour, minute = sample.starts
    while True:
        moment = datetime(year, month, day, hour, minute, tzinfo=IST)
        if moment > now + timedelta(days=1):
            return moment.astimezone(timezone.utc)
        year += 1


def seed_events(db: Session, now: datetime | None = None) -> tuple[list[str], list[str]]:
    """Insert the sample events that are missing. Returns (created codes, skipped codes)."""
    now = now or datetime.now(timezone.utc)
    existing = set(db.scalars(select(Event.code)))
    created, skipped = [], []
    for sample in SAMPLE_EVENTS:
        if sample.code in existing:
            skipped.append(sample.code)
            continue
        db.add(Event(
            code=sample.code, name=sample.name, category=sample.category, venue=sample.venue,
            date_time=starts_at(sample, now), ticket_price=sample.price, seats_available=sample.seats,
        ))
        created.append(sample.code)
    db.commit()
    return created, skipped


def main() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        created, skipped = seed_events(db)
    print(f"Sample events added: {len(created)}. Already present, left unchanged: {len(skipped)}.")


if __name__ == "__main__":
    main()
