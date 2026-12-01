import os
import tempfile
from uuid import UUID

_dir = tempfile.mkdtemp()
os.environ.update(DATABASE_URL=f"sqlite:///{_dir}/t.db", JWT_SECRET="test-secret-test-secret-test-secret-1234", APP_ENV="test", LOGIN_RATE_LIMIT="1000")

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import event  # noqa: E402

from app.db import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import ProjectMember  # noqa: E402


@event.listens_for(engine, "connect")
def _btrim(conn, _):  # SQLite lacks btrim used by CHECK constraints
    conn.create_function("btrim", 1, lambda v: v.strip() if v else v)


@pytest.fixture(autouse=True)
def _db():
    Base.metadata.drop_all(engine); Base.metadata.create_all(engine)


@pytest.fixture
def client():
    return TestClient(app, raise_server_exceptions=False)


@pytest.fixture
def make_user(client):
    def make(name):
        email = f"{name}@example.com"
        r = client.post("/api/v1/auth/register", json={"name": name, "email": email, "password": "correct-horse-battery"})
        assert r.status_code == 201
        t = client.post("/api/v1/auth/login", json={"email": email, "password": "correct-horse-battery"}).json()["data"]
        return {"id": r.json()["data"]["id"], "h": {"Authorization": f"Bearer {t['access_token']}"}}
    return make


@pytest.fixture
def add_member():
    def add(project_id, user_id):
        with SessionLocal() as s:
            s.add(ProjectMember(project_id=UUID(project_id), user_id=UUID(user_id))); s.commit()
    return add
