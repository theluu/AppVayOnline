import pyotp
from sqlalchemy.orm import Session

from app.models.device import Device
from app.models.user import User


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
    db.commit()
    return d.smart_otp_secret


def deactivate(db: Session, user: User) -> None:
    db.query(Device).filter(Device.user_id == user.id).update({Device.smart_otp_secret: None})
    db.commit()


def active_device(db: Session, user: User) -> Device | None:
    return (
        db.query(Device)
        .filter(Device.user_id == user.id, Device.smart_otp_secret.is_not(None))
        .one_or_none()
    )


def verify_smart_otp(db: Session, user: User, device_id: str | None, code: str) -> bool:
    d = active_device(db, user)
    if d is None or (device_id is not None and d.device_id != device_id):
        return False
    return pyotp.TOTP(d.smart_otp_secret).verify(code, valid_window=1)
