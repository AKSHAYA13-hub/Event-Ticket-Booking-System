<<<<<<< HEAD
# Showgate: Event Ticket Booking System

A full-stack app where users find events and book tickets, and admins manage events and seats. Built test-first for the Incubyte TDD kata.

## Features

- Registration, login and JWT-protected API, with bcrypt password hashing and an admin role.
- Upcoming events, with search by name, venue, category, date range and price range.
- Ticket booking with the price locked at booking time, a My Bookings page and owner-only cancellation.
- Admin screens to create, edit and delete events and to add seats.
- Responsive dark navy and orange React UI: hero search, category chips, featured and upcoming sections, event banners, booking dialog and admin dashboard, with loading, empty, error and success states.
- 15 realistic Hyderabad sample events that load into SQLite with one command (`python -m app.seed_events`).

## Technology

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Axios |
| Backend | Python, FastAPI, SQLAlchemy 2, SQLite, python-jose (JWT), bcrypt |
| Tests | Pytest, Vitest, React Testing Library |

## Setup (Windows PowerShell)

Requires Python 3.11 or newer (tested on 3.12) and Node.js 22.13 or newer. Open **two** PowerShell windows, one for the backend and one for the frontend, and keep both running.

**1. Backend** (first window). Run these from the project root:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.seed_events        # optional: loads 15 sample events (safe to repeat)
python -m app.create_admin       # optional: asks for an admin name, email and password
uvicorn app.main:app --reload
```

You should see `Uvicorn running on http://127.0.0.1:8000`. Leave this window open.

- No `.env` file is needed. The first time the backend runs it writes `backend\.env` with a random `SECRET_KEY` and creates `backend\tickets.db`. (`python -m app.init_env` does the same step by hand if you prefer.) Keep that `.env`: if you delete it, a new key is generated and everyone has to log in again.
- If PowerShell blocks `Activate.ps1`, run `Set-ExecutionPolicy -Scope Process RemoteSigned` and activate again.
- Check that it is up: open http://127.0.0.1:8000/api/health (shows `{"status":"ok"}`) and Swagger at http://127.0.0.1:8000/docs. In Swagger click **Authorize** and paste a token from the login endpoint.
- Run `uvicorn` from inside the `backend` folder, with the virtual environment active.

**2. Frontend** (second window), from the project root:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173, choose **Sign up**, create an account, and you are signed in and can browse and book events. No frontend `.env` is needed; the app talks to `http://127.0.0.1:8000` by default.

### Troubleshooting

| Symptom | Fix |
|---|---|
| "Cannot reach the server. Check that the backend is running." | The backend window is not running or crashed. Start it (step 1) and read its last lines. Confirm http://127.0.0.1:8000/api/health opens in your browser. |
| `uvicorn` is not recognised | The virtual environment is not active. Run `.\venv\Scripts\Activate.ps1` in the `backend` folder. |
| `Address already in use` / port 8000 busy | Close the other program, or start on another port (`uvicorn app.main:app --reload --port 8001`) and put `VITE_API_URL=http://127.0.0.1:8001` in `frontend\.env`, then restart `npm run dev`. |
| Frontend started on port 5174 or higher | That is fine. Any local `localhost` or `127.0.0.1` port is allowed by CORS. |
| Everyone is logged out after a restart | `backend\.env` was deleted or its `SECRET_KEY` changed. Keep the file. |
| Start again with an empty database | Stop the backend and delete `backend\tickets.db`. |

### Sample events

`python -m app.seed_events` (run inside `backend`, with the virtual environment active) adds 15 upcoming Hyderabad events across Music, Technology, Sports, Business, Theatre, Workshops and Entertainment. They are stored in the `events` table of your SQLite database, so they appear through the normal API, can be booked, and can be edited or deleted by an admin.

- Safe to run any number of times: an event is added only if its code (for example `HMF-2027`) is not already in the table. Existing events, users and bookings are never changed.
- Dates are fixed 2027 times in IST. If one is no longer in the future when you run the script, it moves forward by whole years.
- The events, venues and prices are sample data for demonstration.
- Event banners are local vector illustrations in `frontend/public/events/`. Regenerate them with `python frontend/scripts/generate_event_art.py`.

### Environment variables

Copy nothing by hand unless you need to change a default. Templates with safe placeholders are in `backend/.env.example` and `frontend/.env.example`. Real `.env` files are listed in `.gitignore` and must never be committed or shared.

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `SECRET_KEY` | At least 32 characters. Created automatically on first start if missing |
| | `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime, default 60 |
| | `CORS_ORIGINS` | Extra frontend addresses, comma separated. Any `http://localhost:<port>` and `http://127.0.0.1:<port>` is already allowed |
| | `DATABASE_URL` | Default `backend/tickets.db` |
| `frontend/.env` (optional) | `VITE_API_URL` | Default `http://127.0.0.1:8000` |
| | `VITE_CURRENCY` | Display currency, default `INR` |

## Running the tests

```powershell
cd backend
.\venv\Scripts\Activate.ps1
pytest
cd ..\frontend
npm test
npm run build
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
backend/app/seed_events.py   idempotent sample-event loader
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

All `/api/events` and `/api/bookings` endpoints, and `/api/auth/me`, need `Authorization: Bearer <token>`.

| Method | Path | Who | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | anyone | `{name, email, password}` |
| POST | `/api/auth/login` | anyone | `{email, password}` returns `{access_token}` |
| GET | `/api/auth/me` | user | Current user |
| GET | `/api/health` | anyone | `{"status":"ok"}`, for checking the server is up |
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
=======
# Event-Ticket-Booking-System
Event Ticket Booking System using React and FastAPI
>>>>>>> 8e93a58dd4bc9520ba6e338b1ab7033827019f6c
