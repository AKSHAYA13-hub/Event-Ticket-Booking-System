"""Regression tests for "Cannot reach the server": the backend must start without a pre-made .env.

conftest.py sets SECRET_KEY for the other tests, so these run the app in a fresh subprocess
with that variable removed, exactly like `uvicorn app.main:app` on a new checkout.
"""
import os
import subprocess
import sys
from pathlib import Path

from app.init_env import ensure_secret_key, init_env

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROBE = "import app.main; from app.core.config import settings; print(len(settings.secret_key))"


def import_app(env_file: Path) -> subprocess.CompletedProcess:
    env = {k: v for k, v in os.environ.items() if k != "SECRET_KEY"}
    env |= {"APP_ENV_FILE": str(env_file), "DATABASE_URL": "sqlite://"}
    return subprocess.run([sys.executable, "-c", PROBE], cwd=BACKEND_DIR, env=env, capture_output=True, text=True)


def key_in(path: Path) -> str:
    return next(line for line in path.read_text().splitlines() if line.startswith("SECRET_KEY=")).split("=", 1)[1]


def test_app_starts_when_env_file_is_missing_and_creates_a_key(tmp_path):
    env_file = tmp_path / ".env"

    result = import_app(env_file)

    assert result.returncode == 0, result.stderr
    assert int(result.stdout.strip().splitlines()[-1]) >= 32
    assert len(key_in(env_file)) >= 32


def test_app_starts_when_env_file_is_empty(tmp_path):
    env_file = tmp_path / ".env"
    env_file.write_text("")

    assert import_app(env_file).returncode == 0
    assert len(key_in(env_file)) >= 32


def test_generated_key_is_kept_on_the_next_start_so_tokens_stay_valid(tmp_path):
    env_file = tmp_path / ".env"
    import_app(env_file)
    first = key_in(env_file)

    assert import_app(env_file).returncode == 0
    assert key_in(env_file) == first


def test_existing_settings_survive_and_unknown_variables_do_not_crash_startup(tmp_path):
    env_file = tmp_path / ".env"
    env_file.write_text("ACCESS_TOKEN_EXPIRE_MINUTES=5\nSOMETHING_ELSE=1")  # no key, no trailing newline

    result = import_app(env_file)

    assert result.returncode == 0, result.stderr
    text = env_file.read_text()
    assert "ACCESS_TOKEN_EXPIRE_MINUTES=5\nSOMETHING_ELSE=1\nSECRET_KEY=" in text


def test_init_env_never_replaces_an_existing_key(tmp_path):
    env_file = tmp_path / ".env"
    env_file.write_text("SECRET_KEY=" + "k" * 40 + "\n")

    assert init_env(env_file) is False
    assert key_in(env_file) == "k" * 40


def test_ensure_secret_key_does_not_raise_when_the_file_cannot_be_written(tmp_path):
    assert ensure_secret_key(tmp_path / "missing-folder" / ".env") is False


def test_health_endpoint_is_public(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_cors_allows_any_local_vite_port_but_not_other_sites(client):
    def preflight(origin):
        return client.options(
            "/api/auth/login",
            headers={"Origin": origin, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"},
        )

    for origin in ("http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174"):
        assert preflight(origin).headers["access-control-allow-origin"] == origin
    assert "access-control-allow-origin" not in preflight("http://evil.example.com").headers


def test_every_documented_route_is_registered(client):
    paths = client.get("/openapi.json").json()["paths"]

    expected = {
        "/api/auth/register": {"post"}, "/api/auth/login": {"post"}, "/api/auth/me": {"get"},
        "/api/events": {"get", "post"}, "/api/events/search": {"get"},
        "/api/events/{event_id}": {"get", "put", "delete"}, "/api/events/{event_id}/add-seats": {"post"},
        "/api/events/{event_id}/book": {"post"}, "/api/bookings/me": {"get"},
        "/api/bookings/{booking_id}/cancel": {"post"},
    }
    for path, methods in expected.items():
        assert methods <= set(paths[path]), path
