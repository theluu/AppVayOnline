from pydantic import BaseModel

from app.schemas.common import Pin


class ChangePassword(BaseModel):
    old_password: str
    new_password: str


class PinIn(BaseModel):
    pin: Pin


class ChangePin(BaseModel):
    old_pin: Pin
    new_pin: Pin


class ResetPin(BaseModel):
    verified_token: str
    new_pin: Pin


class DeviceIn(BaseModel):
    platform: str | None = None
    push_token: str | None = None
    biometric_enabled: bool | None = None


class DeviceOut(BaseModel):
    device_id: str
    platform: str | None
    biometric_enabled: bool
    smart_otp_enabled: bool


class SmartOtpActivate(BaseModel):
    device_id: str
    pin: Pin


class SmartOtpOut(BaseModel):
    secret: str
    period: int = 30
    digits: int = 6
