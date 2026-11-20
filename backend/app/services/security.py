import hashlib
import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.config import get_settings
from app.errors import AppError

PASSWORD_RE = re.compile(r"^(?=.*[A-Za-z])(?=.*\d).{8,}$")
PIN_RE = re.compile(r"^\d{6}$")


def hash_secret(s: str) -> str:
    return bcrypt.hashpw(s.encode(), bcrypt.gensalt(rounds=4 if get_settings().app_env == "test" else 12)).decode()


def verify_secret(s: str, h: str | None) -> bool:
    return bool(h) and bcrypt.checkpw(s.encode(), h.encode())


def sha256(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


def new_opaque_token() -> str:
    return secrets.token_urlsafe(48)


def ensure_strong_password(pw: str) -> None:
    if not PASSWORD_RE.match(pw):
        raise AppError("WEAK_PASSWORD", "Mật khẩu tối thiểu 8 ký tự, gồm chữ và số", 422)


def ensure_pin_format(pin: str) -> None:
    if not PIN_RE.match(pin):
        raise AppError("INVALID_PIN_FORMAT", "Mã PIN gồm 6 chữ số", 422)


def encode_jwt(claims: dict, ttl_seconds: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {**claims, "iat": now, "exp": now + timedelta(seconds=ttl_seconds), "jti": str(uuid.uuid4())}
    return jwt.encode(payload, get_settings().jwt_secret, algorithm="HS256")


def decode_jwt(token: str, typ: str) -> dict:
    try:
        claims = jwt.decode(token, get_settings().jwt_secret, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise AppError("UNAUTHORIZED", "Phiên không hợp lệ hoặc đã hết hạn", 401)
    if claims.get("typ") != typ:
        raise AppError("UNAUTHORIZED", "Phiên không hợp lệ hoặc đã hết hạn", 401)
    return claims
