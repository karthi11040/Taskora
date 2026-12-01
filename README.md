# Taskora

Project/task workspace. FastAPI + SQLAlchemy + PostgreSQL backend (`backend/`), Next.js frontend (`frontend/`), YAML-driven project-based access control (`backend/app/authorization/policies.yaml`).

## Configuration

Copy `.env.example` to `.env` (never commit it). The backend reads env vars (or `../.env`).

| Variable | Default | Purpose |
|---|---|---|
| `APP_ENV` | `development` | `development`, `test` or `production`. Production refuses to start with a weak/placeholder `JWT_SECRET` or `COOKIE_SECURE=false`. |
| `JWT_SECRET` | required | HS256 signing key, 32+ random chars (`python -c "import secrets;print(secrets.token_urlsafe(48))"`). |
| `JWT_ISSUER` / `JWT_AUDIENCE` | `taskora` / `taskora-web` | Token claims. |
| `ACCESS_TOKEN_MINUTES` | `15` | Access token lifetime. |
| `DATABASE_URL` | compose `db` host | SQLAlchemy URL, e.g. `postgresql+psycopg://user:pw@host:5432/db`. Compose builds it from the `POSTGRES_*` vars. |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | `taskora` / `taskora` / required | Postgres container. |
| `APP_ORIGIN` | `http://localhost:3000` | Frontend origin. |
| `CORS_ORIGINS` | empty (= `APP_ORIGIN`) | Comma-separated CORS allowlist. |
| `COOKIE_SECURE` | `false` | Must be `true` in production. |
| `LOG_LEVEL` | `INFO` | JSON logs to stdout; each line has `request_id`. |
| `AUTO_CREATE_TABLES` | `true` | `create_all` at startup (no Alembic migrations yet). |
| `LOGIN_RATE_LIMIT` | `10` | Login attempts/min per client IP + email (per process). |
| `BACKEND_INTERNAL_URL` | `http://localhost:8000` | Frontend build/run: where `/api/*` is proxied. |
| `SESSION_DAYS` | `7` | Reserved (refresh sessions not implemented). |

## Run

```
cp .env.example .env   # then set POSTGRES_PASSWORD and JWT_SECRET
docker compose up --build        # web :3000, api :8000
```
Local dev: `cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload`; `cd frontend && npm ci && npm run dev`.

Endpoints: `GET /health` (liveness), `GET /ready` (DB check, 503 if down), `/docs` (OpenAPI), `/api/v1/{auth,projects,tasks}`. Errors are `{"error": {"message": ...}}`; lists take `page`/`limit` (max 100).

## Test, lint, build

```
cd backend  && python -m pytest -q && ruff check .      # uses SQLite, no DB needed
cd frontend && npm ci && npm run typecheck && npm test && npm run build
```
CI (`.github/workflows/ci.yml`) runs the same plus Docker image builds.

## Deploy notes

Terminate TLS at a proxy, set `APP_ENV=production`, `COOKIE_SECURE=true`, a real `JWT_SECRET`, and a `CORS_ORIGINS` list. Run one backend process per replica only if the login rate limit is acceptable per-process.
