import secrets
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.config import get_settings
from app.errors import AppError
from app.integrations.otp_sender import otp_sender
from app.models.otp import OtpChallenge
from app.services.security import decode_jwt, encode_jwt, hash_secret, verify_secret

OTP_TTL_SECONDS = 300
MAX_ATTEMPTS = 5
DEV_OTP = "123456"


def _now(now: datetime | None) -> datetime:
    return now or datetime.now(timezone.utc)


def create_otp(
    db: Session, phone: str, purpose: str, ref: str | None = None, now: datetime | None = None
) -> OtpChallenge:
    code = DEV_OTP if get_settings().is_dev else f"{secrets.randbelow(10**6):06d}"
    ch = OtpChallenge(
        phone=phone,
        purpose=purpose,
        ref=ref,
        code_hash=hash_secret(code),
        expires_at=_now(now) + timedelta(seconds=OTP_TTL_SECONDS),
    )
    db.add(ch)
    db.commit()
    otp_sender.send(phone, code, purpose)
    return ch


def verify_otp(
    db: Session, challenge_id: uuid.UUID, code: str, now: datetime | None = None
) -> OtpChallenge:
    ch = db.get(OtpChallenge, challenge_id, with_for_update=True)
    if ch is None:
        raise AppError("OTP_NOT_FOUND", "Mã xác thực không tồn tại", 404)
    if ch.verified_at is not None:
        raise AppError("OTP_USED", "Mã OTP đã được sử dụng", 400)
    if ch.attempts >= MAX_ATTEMPTS:
        raise AppError("OTP_LOCKED", "Bạn đã nhập sai quá số lần cho phép", 400)
    if _now(now) > ch.expires_at:
        raise AppError("OTP_EXPIRED", "Mã OTP đã hết hạn", 400)
    if not verify_secret(code, ch.code_hash):
        ch.attempts += 1
        db.commit()
        raise AppError("OTP_INVALID", "Mã OTP không chính xác", 400)
    ch.verified_at = _now(now)
    db.commit()
    return ch


VERIFIED_TTL = 600


def issue_verified_token(ch: OtpChallenge) -> str:
    return encode_jwt(
        {"typ": "verified", "phone": ch.phone, "purpose": ch.purpose, "cid": str(ch.id)}, VERIFIED_TTL
    )


def consume_verified_token(token: str, purpose: str) -> dict:
    """Returns claims {phone, cid, purpose} if token is valid for purpose."""
    claims = decode_jwt(token, "verified")
    if claims.get("purpose") != purpose:
        raise AppError("UNAUTHORIZED", "Phiên xác thực không hợp lệ", 401)
    return claims
