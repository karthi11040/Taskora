from __future__ import annotations

from functools import lru_cache
from uuid import UUID

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file="../.env", extra="ignore")
    database_url: str = "postgresql+psycopg://taskora:taskora@db:5432/taskora"
    jwt_secret: str
    jwt_issuer: str = "taskora"
    jwt_audience: str = "taskora-web"
    access_token_minutes: int = 15
    app_origin: str = "http://localhost:3000"
    cookie_secure: bool = False
    app_env: str = "development"  # development | test | production
    cors_origins: str = ""  # comma-separated allowlist; defaults to app_origin
    log_level: str = "INFO"
    auto_create_tables: bool = True  # create_all at startup; replace with migrations
    smtp_host: str = ""  # empty disables email
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "Taskora <no-reply@localhost>"
    login_rate_limit: int = 10 # attempts per minute per client+email

    @model_validator(mode="after")
    def _production_guard(self):
        weak = len(self.jwt_secret) < 32 or any(w in self.jwt_secret.lower() for w in ("replace", "changeme", "secret"))
        if self.app_env == "production" and (weak or not self.cookie_secure):
            raise ValueError("production requires a strong JWT_SECRET (>=32 chars, not a placeholder) and COOKIE_SECURE=true")
        return self

    @property
    def cors_allowlist(self) -> list[str]:
        return [o.strip() for o in (self.cors_origins or self.app_origin).split(",") if o.strip()]


@lru_cache
def settings() -> Settings:
    return Settings()


passwords = PasswordHasher()


def hash_password(password: str) -> str:
    return passwords.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return passwords.verify(password_hash, password)
    except VerifyMismatchError:
        return False


def encode_access_token(user_id: UUID, session_id: UUID) -> str:
    from datetime import UTC, datetime, timedelta

    cfg = settings()
    now = datetime.now(UTC)
    return jwt.encode(
        {"sub": str(user_id), "sid": str(session_id), "iss": cfg.jwt_issuer,
         "aud": cfg.jwt_audience, "iat": now, "exp": now + timedelta(minutes=cfg.access_token_minutes),
         "typ": "access"}, cfg.jwt_secret, algorithm="HS256")


def decode_access_token(token: str) -> dict[str, str]:
    cfg = settings()
    return jwt.decode(token, cfg.jwt_secret, algorithms=["HS256"], issuer=cfg.jwt_issuer,
                      audience=cfg.jwt_audience, options={"require": ["sub", "sid", "exp", "iat", "typ"]})

