# Showgate: Event Ticket Booking System

A full-stack app where users find events and book tickets, and admins manage events and seats. Built test-first for the Incubyte TDD kata.

## Features

- Registration, login and JWT-protected API, with bcrypt password hashing and an admin role.
- Upcoming events, with search by name, venue, category, date range and price range.
- Ticket booking with the price locked at booking time, a My Bookings page and owner-only cancellation.
- Admin screens to create, edit and delete events and to add seats.
- Responsive React UI with loading, empty, error and success states.

## Technology

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Axios |
| Backend | Python, FastAPI, SQLAlchemy 2, SQLite, python-jose (JWT), bcrypt |
| Tests | Pytest, Vitest, React Testing Library |

## Setup (Windows PowerShell)

Requires Python 3.11+ and Node.js 22.13+.

**Backend** (first terminal):

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.init_env          # writes backend\.env with a random SECRET_KEY
python -m app.create_admin      # prompts for the admin's name, email and password
uvicorn app.main:app --reload
```

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process RemoteSigned` first.
The API runs at http://127.0.0.1:8000 and Swagger UI at http://127.0.0.1:8000/docs (click **Authorize** and paste a token from the login endpoint).

**Frontend** (second terminal):

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173.

### Environment variables

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `SECRET_KEY` | Required, at least 32 characters |
| | `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime, default 60 |
| | `CORS_ORIGINS` | Comma-separated frontend addresses |
| | `DATABASE_URL` | Default `backend/tickets.db` |
| `frontend/.env` (optional) | `VITE_API_URL` | Default `http://127.0.0.1:8000` |
| | `VITE_CURRENCY` | Display currency, default `INR` |

## Running the tests

```powershell
cd backend;  .\venv\Scripts\Activate.ps1; pytest
cd ..\frontend; npm test
```

`pytest` also works from the repository root. Latest results: [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Architecture

```
backend/app
  routers/        HTTP only: parse the request, call a service
  services/       business rules
  repositories/   database queries
  schemas/        request and response validation (Pydantic)
  models/         SQLAlchemy tables
  core/           settings, security, domain errors
  dependencies.py current user, admin check, service wiring
frontend/src
  pages/  components/  context/ (auth)  hooks/  api/ (HTTP client)  utils/
```

Services raise domain errors, and one handler in `main.py` turns them into HTTP responses.

### Preventing overselling

Booking runs a single conditional `UPDATE`: seats are reduced only if enough remain and the event has not started. The booking row is saved in the same transaction. Cancellation uses the same idea on the booking status, so seats are returned once. Both are tested with parallel threads against a real database file.

## Database design

| Table | Columns |
|---|---|
| `users` | id, name, email (unique), hashed_password, is_admin |
| `events` | id, code (unique), name, venue, category, date_time (UTC), ticket_price, seats_available |
| `bookings` | id, user_id → users, event_id → events, tickets, total_price, booked_at (UTC), status |

## API

All `/api/events` and `/api/bookings` endpoints need `Authorization: Bearer <token>`.

| Method | Path | Who | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | anyone | `{name, email, password}` |
| POST | `/api/auth/login` | anyone | `{email, password}` returns `{access_token}` |
| GET | `/api/auth/me` | user | Current user |
| GET | `/api/events` | user | Upcoming; admins may add `?include_past=true` |
| GET | `/api/events/search` | user | `name, venue, category, date_from, date_to, min_price, max_price` |
| GET | `/api/events/{id}` | user | One event |
| POST | `/api/events` | admin | Create; `date_time` needs a timezone |
| PUT | `/api/events/{id}` | admin | Changes only the fields sent |
| DELETE | `/api/events/{id}` | admin | Refused if the event has bookings |
| POST | `/api/events/{id}/add-seats` | admin | `{seats}` |
| POST | `/api/events/{id}/book` | user | `{tickets}` |
| GET | `/api/bookings/me` | user | Own bookings |
| POST | `/api/bookings/{id}/cancel` | owner | Before the event starts |

Errors: 401 not logged in, 403 not allowed, 404 missing, 409 rule conflict (sold out, duplicate code, already cancelled), 422 invalid input.

## Screenshots

| Login | Events |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Events](docs/screenshots/dashboard.png) |

| Search | Booking |
|---|---|
| ![Search](docs/screenshots/search.png) | ![Booking](docs/screenshots/booking.png) |

| My Bookings | Admin |
|---|---|
| ![My Bookings](docs/screenshots/my-bookings.png) | ![Admin](docs/screenshots/admin.png) |

<img src="docs/screenshots/mobile.png" alt="Mobile view" width="300">

## Known limitations

- The token is kept in `localStorage`; an httpOnly cookie would resist script injection better.
- No rate limiting, password reset or email verification.
- Prices are stored as floating point and rounded to two decimals.
- No database migrations; tables are created at startup.
- Lists are not paginated.
- An event with any booking, even a cancelled one, cannot be deleted, to keep booking history.

## My AI Usage

**Tools used:** Claude (Anthropic).

**How I used it:**

- Early work: folder structure and setup commands, SQLAlchemy models, pytest fixtures, login tests and login flow, as recorded in those commit messages.
- Later: I gave Claude the partly built project and the assessment PDF. Claude diagnosed the startup and import errors, then wrote most of the remaining backend and frontend code, the tests, this documentation and the screenshots, committing tests before implementation. These commits say "Written by Claude" and carry a co-author trailer.

**My reflection:**

> _To be written by me before submission: how AI changed my workflow, what I checked or changed myself, and what I learned._

The conversation history is in [`prompts/`](prompts/).
