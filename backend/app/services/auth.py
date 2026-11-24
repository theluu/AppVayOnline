import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.config import get_settings
from app.errors import AppError
from app.models.session import RefreshToken
from app.models.user import User, new_customer_code
from app.services.security import encode_jwt, ensure_strong_password, hash_secret, new_opaque_token, sha256


def issue_tokens(
    db: Session, user: User, device_id: str | None = None, family_id: uuid.UUID | None = None
) -> dict:
    s = get_settings()
    raw = new_opaque_token()
    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=sha256(raw),
            family_id=family_id or uuid.uuid4(),
            device_id=device_id,
            expires_at=datetime.now(timezone.utc) + timedelta(seconds=s.refresh_ttl_seconds),
        )
    )
    db.commit()
    access = encode_jwt({"typ": "access", "sub": str(user.id)}, s.access_ttl_seconds)
    return {"access_token": access, "refresh_token": raw, "token_type": "bearer"}


def phone_taken(db: Session, phone: str) -> bool:
    return db.query(User.id).filter(User.phone == phone).first() is not None


def create_user(db: Session, phone: str, email: str | None, password: str) -> User:
    ensure_strong_password(password)
    if phone_taken(db, phone):
        raise AppError("PHONE_EXISTS", "Số điện thoại đã được đăng ký", 409)
    user = User(
        phone=phone,
        email=email,
        password_hash=hash_secret(password),
        status="PENDING_KYC",
        customer_code=new_customer_code(),
    )
    db.add(user)
    db.commit()
    return user


INVALID_CREDENTIALS = ("INVALID_CREDENTIALS", "Số điện thoại hoặc mật khẩu không đúng")


def authenticate(db: Session, phone: str, password: str) -> User:
    from app.services.security import verify_secret

    user = db.query(User).filter(User.phone == phone).one_or_none()
    if user is None or not verify_secret(password, user.password_hash):
        raise AppError(*INVALID_CREDENTIALS, 401)
    if user.status == "LOCKED":
        raise AppError("ACCOUNT_LOCKED", "Tài khoản đã bị khoá", 403)
    return user


def rotate_refresh(db: Session, raw: str) -> dict:
    now = datetime.now(timezone.utc)
    rt = db.query(RefreshToken).filter(RefreshToken.token_hash == sha256(raw)).with_for_update().one_or_none()
    if rt is None or rt.revoked_at is not None or rt.expires_at < now:
        raise AppError("UNAUTHORIZED", "Phiên đăng nhập đã hết hạn", 401)
    if rt.used_at is not None:
        revoke_family(db, rt.family_id)
        raise AppError("TOKEN_REUSED", "Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại", 401)
    rt.used_at = now
    user = db.get(User, rt.user_id)
    return issue_tokens(db, user, rt.device_id, family_id=rt.family_id)


def revoke_family(db: Session, family_id: uuid.UUID) -> None:
    now = datetime.now(timezone.utc)
    db.query(RefreshToken).filter(
        RefreshToken.family_id == family_id, RefreshToken.revoked_at.is_(None)
    ).update({RefreshToken.revoked_at: now})
    db.commit()


def logout(db: Session, user: User, raw: str) -> None:
    rt = db.query(RefreshToken).filter(
        RefreshToken.token_hash == sha256(raw), RefreshToken.user_id == user.id
    ).one_or_none()
    if rt is not None:
        revoke_family(db, rt.family_id)


def revoke_all(db: Session, user: User) -> None:
    now = datetime.now(timezone.utc)
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user.id, RefreshToken.revoked_at.is_(None)
    ).update({RefreshToken.revoked_at: now})
    db.commit()
