from __future__ import annotations

import os
from functools import lru_cache
from uuid import UUID

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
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

