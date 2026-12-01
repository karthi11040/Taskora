import pytest
from pydantic import ValidationError

from app.core import Settings


def test_register_login_me(client, make_user):
    u = make_user("alice")
    r = client.get("/api/v1/auth/me", headers=u["h"])
    assert r.status_code == 200 and r.json()["data"]["email"] == "alice@example.com"
    assert "password" not in r.text


def test_duplicate_email_409(client, make_user):
    make_user("bob")
    r = client.post("/api/v1/auth/register", json={"name": "b", "email": "BOB@example.com", "password": "correct-horse-battery"})
    assert r.status_code == 409 and "error" in r.json()


def test_bad_login_and_validation_json(client, make_user):
    make_user("carol")
    assert client.post("/api/v1/auth/login", json={"email": "carol@example.com", "password": "nope"}).status_code == 401
    r = client.post("/api/v1/auth/register", json={"name": "x", "email": "x@example.com", "password": "short"})
    assert r.status_code == 422 and r.json()["error"]["details"]


@pytest.mark.parametrize("h", [{}, {"Authorization": "Bearer junk"}, {"Authorization": "Basic x"}])
def test_requires_auth(client, h):
    assert client.get("/api/v1/projects", headers=h).status_code == 401


def test_login_rate_limit(client, monkeypatch):
    from app.core import settings
    monkeypatch.setattr(settings(), "login_rate_limit", 2)
    codes = [client.post("/api/v1/auth/login", json={"email": "rl@example.com", "password": "x"}).status_code for _ in range(3)]
    assert codes == [401, 401, 429]


def test_prod_rejects_weak_secret():
    with pytest.raises(ValidationError):
        Settings(jwt_secret="replace-with-a-random-32-byte-secret-xx", app_env="production", cookie_secure=True)
    Settings(jwt_secret="k9$Lq2vXz8Wm4Rt7Yb1Nc6Hd3Fg0Js5A", app_env="production", cookie_secure=True)


def test_ops_endpoints_and_headers(client):
    assert client.get("/health").json() == {"data": {"status": "ok"}}
    r = client.get("/ready")
    assert r.status_code == 200 and r.headers["x-request-id"] and r.headers["x-content-type-options"] == "nosniff"
    assert client.get("/nope").json()["error"]["message"]
