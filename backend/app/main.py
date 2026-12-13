from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app import models  # noqa: F401  (registers tables on Base)
from app.core.config import settings
from app.core.exceptions import DomainError
from app.database import Base, engine
from app.routers import auth, bookings, events


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create tables on startup."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Event Ticket Booking API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_origin_regex=settings.cors_origin_regex or None,
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.exception_handler(DomainError)
def handle_domain_error(_request: Request, error: DomainError):
    return JSONResponse({"detail": error.message}, status_code=error.status_code)


@app.get("/api/health", tags=["health"])
def health():
    """Lets the frontend, scripts and humans check that the API is up."""
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)
