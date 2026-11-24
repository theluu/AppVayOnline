import hmac
from datetime import datetime, timezone

import pyotp
from sqlalchemy.orm import Session

from app.models.device import Device
from app.models.user import User

MAX_SMART_OTP_FAILURES = 5


def get_device(db: Session, user: User, device_id: str) -> Device:
    d = db.query(Device).filter_by(user_id=user.id, device_id=device_id).one_or_none()
    if d is None:
        d = Device(user_id=user.id, device_id=device_id)
        db.add(d)
        db.flush()
    return d


def activate(db: Session, user: User, device_id: str) -> str:
    # Mỗi user chỉ có 1 thiết bị Smart OTP: tắt ở thiết bị khác.
    db.query(Device).filter(Device.user_id == user.id).update({Device.smart_otp_secret: None})
    d = get_device(db, user, device_id)
    d.smart_otp_secret = pyotp.random_base32()
    d.smart_otp_failures = 0
    d.smart_otp_last_counter = None
    db.commit()
    return d.smart_otp_secret


def deactivate(db: Session, user: User) -> None:
    db.query(Device).filter(Device.user_id == user.id).update({Device.smart_otp_secret: None})
    db.commit()


def active_device(db: Session, user: User) -> Device | None:
    return (
        db.query(Device)
        .filter(Device.user_id == user.id, Device.smart_otp_secret.is_not(None))
        .first()
    )


def verify_smart_otp(db: Session, user: User, device_id: str | None, code: str) -> bool:
    """Chấp nhận lệch ±1 chu kỳ; mỗi mã chỉ dùng 1 lần; sai quá MAX lần thì huỷ Smart OTP (quay về SMS OTP)."""
    d = (
        db.query(Device)
        .filter(Device.user_id == user.id, Device.smart_otp_secret.is_not(None))
        .with_for_update()
        .first()
    )
    if d is None or (device_id is not None and d.device_id != device_id):
        return False
    totp = pyotp.TOTP(d.smart_otp_secret)
    now_counter = totp.timecode(datetime.now(timezone.utc))
    matched = next(
        (c for c in (now_counter - 1, now_counter, now_counter + 1) if hmac.compare_digest(totp.generate_otp(c), code)),
        None,
    )
    if matched is None or (d.smart_otp_last_counter is not None and matched <= d.smart_otp_last_counter):
        d.smart_otp_failures += 1
        if d.smart_otp_failures >= MAX_SMART_OTP_FAILURES:
            d.smart_otp_secret = None
        db.commit()
        return False
    d.smart_otp_failures = 0
    d.smart_otp_last_counter = matched
    db.commit()
    return True
