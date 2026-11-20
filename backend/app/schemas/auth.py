import uuid

from pydantic import BaseModel, EmailStr

from app.schemas.common import Phone


class SignupStart(BaseModel):
    phone: Phone
    email: EmailStr | None = None


class ChallengeOut(BaseModel):
    challenge_id: uuid.UUID


class OtpVerify(BaseModel):
    challenge_id: uuid.UUID
    code: str


class VerifiedOut(BaseModel):
    verified_token: str


class SignupComplete(BaseModel):
    verified_token: str
    password: str
    email: EmailStr | None = None
    device_id: str | None = None


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
