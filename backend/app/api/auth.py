import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.errors import AppError
from app.models.otp import OtpChallenge
from app.schemas.auth import (
    ChallengeOut, OtpVerify, SignupComplete, SignupStart, TokenPair, VerifiedOut,
)
from app.services import auth as auth_svc
from app.services.otp import consume_verified_token, create_otp, issue_verified_token, verify_otp

router = APIRouter(prefix="/auth", tags=["auth"])

# Email nhập ở bước start được giữ tạm trong challenge.ref để dùng khi complete.


@router.post("/signup/start", response_model=ChallengeOut)
def signup_start(body: SignupStart, db: Session = Depends(get_db)):
    if auth_svc.phone_taken(db, body.phone):
        raise AppError("PHONE_EXISTS", "Số điện thoại đã được đăng ký", 409)
    ch = create_otp(db, body.phone, "SIGNUP", ref=body.email)
    return {"challenge_id": ch.id}


@router.post("/otp/verify", response_model=VerifiedOut)
def otp_verify(body: OtpVerify, db: Session = Depends(get_db)):
    ch = verify_otp(db, body.challenge_id, body.code)
    return {"verified_token": issue_verified_token(ch)}


@router.post("/signup/complete", response_model=TokenPair)
def signup_complete(body: SignupComplete, db: Session = Depends(get_db)):
    claims = consume_verified_token(body.verified_token, "SIGNUP")
    ch = db.get(OtpChallenge, uuid.UUID(claims["cid"]))
    email = body.email or (ch.ref if ch else None)
    user = auth_svc.create_user(db, claims["phone"], email, body.password)
    return auth_svc.issue_tokens(db, user, body.device_id)
