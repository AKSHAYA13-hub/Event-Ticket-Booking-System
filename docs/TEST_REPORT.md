# Test report

## Update after the "Cannot reach the server" fix (2026-12-13)

Run on Linux with Python 3.12.3 and Node v22.23.5, from a fresh virtual environment and `npm ci`. Not yet run on Windows.

**Root cause:** `backend/.env` did not exist and `SECRET_KEY` has no default, so `import app.main` raised a `ValidationError`, uvicorn exited, and the browser saw no server at all. The old tests passed anyway because `conftest.py` sets `SECRET_KEY` before the app is imported. The backend now creates `backend/.env` with a random key on first start (`app/core/config.py`, `app/init_env.py`), ignores unknown `.env` entries, and allows any local Vite port through CORS.

| Check | Result |
|---|---|
| Backend `pytest` | 83 passed (74 before, plus 9 in `tests/test_startup.py`) |
| Frontend `npm test` | 36 passed |
| `npm run build` | Succeeds |
| `npm run lint` | 2 warnings, both already present in `AuthContext.jsx`, 0 errors |
| Start uvicorn with no `.env` and no `SECRET_KEY` | Starts, writes `.env`, creates `tickets.db`, `/docs` returns 200, `/api/health` returns ok |
| Same start on the original code | Fails with `secret_key: Field required`; the new startup test fails the same way |

Live checks over real HTTP against that server: all 13 documented routes plus `/api/health` appear in `/openapi.json`; CORS preflight is allowed for `localhost:5173`, `127.0.0.1:5173` and `localhost:5174` and refused for an unrelated origin; register returns 201 and a duplicate email 409; a short password returns 422; wrong password and unknown email both return 401; login returns a three-part JWT; `/me` returns 200 with the token and 401 without or with a forged one; a normal user creating an event gets 403; booking 3 tickets takes seats from 450 to 447; asking for too many seats returns 409; another user cancelling the booking gets 403; the owner cancelling returns the seats to 450; cancelling twice returns 409; an admin can add seats and create an event; after restarting the server the key is unchanged, the old token still works and the booking is still there.

Front end against the live server (the real `App`, real Axios and XHR with CORS enforced, in jsdom, not a real browser because none could be installed in the sandbox): a wrong login shows "Invalid email or password", registration signs the new user in and stores a JWT, the seeded events load, 2 tickets are booked, the booking appears in My Bookings and is cancelled, and logout clears the token.

---

## Update after the redesign and sample events (2026-12-13)

Run on Linux with Python 3.13.18 and Node v22.23.5.

| Check | Result |
|---|---|
| Backend `pytest` | 74 passed (69 before, plus 5 for the seed script) |
| Frontend `npm test` | 36 passed (27 before, plus 9 for chips, hero search, featured/upcoming split, image mapping and the details page) |
| `npm run build` | Succeeds |
| `npm run lint` | 2 warnings, both already present in `AuthContext.jsx` |

Browser run against a fresh SQLite file (Chromium, scripted): the seed loaded 15 events and a second run added 0; all 15 appear on the home page with loading images; name search, category chip, and venue plus price filters work; a user can register, book 2 tickets (seats 500 to 498), see the booking, and cancel it (seats back to 500); a non-admin is redirected from `/admin`; an admin can create, add seats to, edit and delete an event; no horizontal scroll at 390 px width. The only console errors came from the sandbox blocking Google Fonts, which the app does not need to work.

The earlier report from before the redesign follows unchanged.

---

Run on 2026-12-13 in Linux with Python 3.11.18 and Node v22.23.5. Not yet run on Windows.

## Backend (pytest)
```
.....................................................................    [100%]
=============================== warnings summary ===============================
../../../../tmp/v311/lib/python3.11/site-packages/fastapi/testclient.py:1
  /tmp/v311/lib/python3.11/site-packages/fastapi/testclient.py:1: StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated; install `httpx2` instead.
    from starlette.testclient import TestClient as TestClient  # noqa
================================ tests coverage ================================
_______________ coverage: platform linux, python 3.11.18-final-0 _______________
Name                                     Stmts   Miss  Cover   Missing
app/__init__.py                              0      0   100%
app/core/__init__.py                         0      0   100%
app/core/config.py                          12      0   100%
app/core/exceptions.py                      19      0   100%
app/core/security.py                        13      0   100%
app/create_admin.py                         24      7    71%   27-32, 36
app/database.py                             30      5    83%   12, 50-54
app/dependencies.py                         37      1    97%   48
app/init_env.py                             10      1    90%   19
app/main.py                                 21      2    90%   17-18
app/models/__init__.py                       4      0   100%
app/models/booking.py                       20      0   100%
app/models/event.py                         14      0   100%
app/models/user.py                          10      0   100%
app/repositories/__init__.py                 0      0   100%
app/repositories/booking_repository.py      15      0   100%
app/repositories/event_repository.py        37      0   100%
app/repositories/user_repository.py         14      0   100%
app/routers/__init__.py                      0      0   100%
app/routers/auth.py                         15      0   100%
app/routers/bookings.py                     15      0   100%
app/routers/events.py                       29      0   100%
app/schemas/__init__.py                      0      0   100%
app/schemas/booking.py                      17      0   100%
app/schemas/event.py                        56      0   100%
app/schemas/user.py                         22      0   100%
app/services/__init__.py                     0      0   100%
app/services/auth_service.py                24      3    88%   21-23
app/services/booking_service.py             43      0   100%
app/services/event_service.py               49      3    94%   56-58
TOTAL                                      550     22    96%
69 passed, 1 warning in 41.81s
```
## Frontend (Vitest)
```
 ✓ src/pages/AuthPages.test.jsx > LoginPage > logs in with the typed credentials 352ms
 ✓ src/pages/AuthPages.test.jsx > LoginPage > shows why login failed 187ms
 ✓ src/pages/AuthPages.test.jsx > RegisterPage > rejects a short password before calling the API 169ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > validates a new event before sending it 274ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > sends only the fields that changed, so seats are not overwritten 181ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > adds seats 63ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage > deletes only after confirmation 64ms
 ✓ src/components/BookingModal.test.jsx > BookingModal > blocks an invalid ticket count "" 269ms
 ✓ src/components/BookingModal.test.jsx > BookingModal > blocks an invalid ticket count "0" 78ms
 ✓ src/components/BookingModal.test.jsx > BookingModal > blocks an invalid ticket count "1.5" 81ms
 ✓ src/components/BookingModal.test.jsx > BookingModal > blocks an invalid ticket count "5" 54ms
 ✓ src/components/BookingModal.test.jsx > BookingModal > clears the error once the count is edited 89ms
 ✓ src/components/BookingModal.test.jsx > BookingModal > books and confirms 56ms
 ✓ src/components/BookingModal.test.jsx > BookingModal > shows the server error 48ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > lists upcoming events and searches with filters 303ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > can filter by a category outside the suggested list 78ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > shows a load error with a retry 43ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > offers cancel only where allowed, and asks before cancelling 263ms
 ✓ src/components/EventCard.test.jsx > EventCard > lets the user book an open event 230ms
 ✓ src/components/EventCard.test.jsx > EventCard > disables booking: Sold out 22ms
 ✓ src/components/EventCard.test.jsx > EventCard > disables booking: Already started 18ms
 ✓ src/components/ProtectedRoute.test.jsx > ProtectedRoute > redirects visitors who are not logged in 28ms
 ✓ src/components/ProtectedRoute.test.jsx > ProtectedRoute > keeps non-admins out of admin pages 4ms
 ✓ src/components/ProtectedRoute.test.jsx > ProtectedRoute > lets admins in 3ms
 ✓ src/utils/format.test.js > eventStatus > knows whether an event is open, sold out or started 2ms
 ✓ src/utils/format.test.js > buildSearchParams > drops blank filters and covers whole days 1ms
 ✓ src/utils/format.test.js > errorMessage > reads API, validation and network errors 0ms
 Test Files  8 passed (8)
      Tests  27 passed (27)
```
