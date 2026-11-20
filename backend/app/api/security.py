from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import current_user
from app.db import get_db
from app.errors import AppError
from app.models.user import User
from app.schemas.auth import ChallengeOut
from app.schemas.security import (
    ChangePassword, ChangePin, DeviceIn, DeviceOut, PinIn, ResetPin, SmartOtpActivate, SmartOtpOut,
)
from app.services import smart_otp
from app.services.auth import revoke_all
from app.services.otp import consume_verified_token, create_otp
from app.services.security import ensure_strong_password, hash_secret, verify_secret

router = APIRouter(prefix="/me", tags=["security"])


def verify_pin(user: User, pin: str) -> None:
    if not user.pin_hash:
        raise AppError("PIN_NOT_SET", "Bạn chưa tạo mã PIN", 400)
    if not verify_secret(pin, user.pin_hash):
        raise AppError("PIN_INVALID", "Mã PIN không đúng", 400)


@router.post("/password", status_code=204)
def change_password(body: ChangePassword, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not verify_secret(body.old_password, user.password_hash):
        raise AppError("INVALID_CREDENTIALS", "Mật khẩu hiện tại không đúng", 400)
    ensure_strong_password(body.new_password)
    user.password_hash = hash_secret(body.new_password)
    db.add(user)
    db.commit()


@router.post("/pin", status_code=204)
def create_pin(body: PinIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.pin_hash:
        raise AppError("PIN_EXISTS", "Bạn đã có mã PIN", 409)
    user.pin_hash = hash_secret(body.pin)
    db.add(user)
    db.commit()


@router.put("/pin", status_code=204)
def change_pin(body: ChangePin, user: User = Depends(current_user), db: Session = Depends(get_db)):
    verify_pin(user, body.old_pin)
    user.pin_hash = hash_secret(body.new_pin)
    db.add(user)
    db.commit()


@router.post("/pin/forgot", response_model=ChallengeOut)
def forgot_pin(user: User = Depends(current_user), db: Session = Depends(get_db)):
    ch = create_otp(db, user.phone, "RESET_PIN")
    return {"challenge_id": ch.id}


@router.post("/pin/reset", status_code=204)
def reset_pin(body: ResetPin, user: User = Depends(current_user), db: Session = Depends(get_db)):
    claims = consume_verified_token(body.verified_token, "RESET_PIN")
    if claims["phone"] != user.phone:
        raise AppError("UNAUTHORIZED", "Phiên xác thực không hợp lệ", 401)
    user.pin_hash = hash_secret(body.new_pin)
    db.add(user)
    db.commit()
    smart_otp.deactivate(db, user)


@router.put("/devices/{device_id}", response_model=DeviceOut)
def upsert_device(device_id: str, body: DeviceIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    d = smart_otp.get_device(db, user, device_id)
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(d, k, v)
    db.commit()
    return DeviceOut(
        device_id=d.device_id, platform=d.platform, biometric_enabled=d.biometric_enabled,
        smart_otp_enabled=d.smart_otp_secret is not None,
    )


@router.post("/smart-otp/activate", response_model=SmartOtpOut)
def smart_otp_activate(body: SmartOtpActivate, user: User = Depends(current_user), db: Session = Depends(get_db)):
    verify_pin(user, body.pin)
    return SmartOtpOut(secret=smart_otp.activate(db, user, body.device_id))


@router.post("/smart-otp/deactivate", status_code=204)
def smart_otp_deactivate(body: PinIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    verify_pin(user, body.pin)
    smart_otp.deactivate(db, user)
