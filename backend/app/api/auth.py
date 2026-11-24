import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.errors import AppError
from app.models.otp import OtpChallenge
from app.api.deps import current_user
from app.models.user import User
from app.schemas.auth import (
    ChallengeOut, Login, OtpVerify, PhoneIn, RefreshIn, ResetPassword, SignupComplete,
    SignupStart, TokenPair, VerifiedOut,
)
from app.services.security import ensure_strong_password, hash_secret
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


@router.post("/login", response_model=TokenPair)
def login(body: Login, db: Session = Depends(get_db)):
    user = auth_svc.authenticate(db, body.phone, body.password)
    return auth_svc.issue_tokens(db, user, body.device_id)


@router.post("/refresh", response_model=TokenPair)
def refresh(body: RefreshIn, db: Session = Depends(get_db)):
    return auth_svc.rotate_refresh(db, body.refresh_token)


@router.post("/logout", status_code=204)
def logout(body: RefreshIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    auth_svc.logout(db, user, body.refresh_token)


@router.post("/password/forgot", response_model=ChallengeOut)
def password_forgot(body: PhoneIn, db: Session = Depends(get_db)):
    # Luôn trả challenge để không lộ SĐT có tồn tại hay không.
    ch = create_otp(db, body.phone, "RESET_PASSWORD")
    return {"challenge_id": ch.id}


@router.post("/password/reset", status_code=204)
def password_reset(body: ResetPassword, db: Session = Depends(get_db)):
    claims = consume_verified_token(body.verified_token, "RESET_PASSWORD")
    ensure_strong_password(body.new_password)
    user = db.query(User).filter(User.phone == claims["phone"]).one_or_none()
    if user is None:
        raise AppError("UNAUTHORIZED", "Phiên xác thực không hợp lệ", 401)
    user.password_hash = hash_secret(body.new_password)
    db.commit()
    auth_svc.revoke_all(db, user)
