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
