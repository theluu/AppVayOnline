import uuid

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.db import get_db
from app.errors import AppError
from app.models.user import User
from app.services.security import decode_jwt

bearer = HTTPBearer(auto_error=False)


def current_user(
    cred: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)
) -> User:
    if cred is None:
        raise AppError("UNAUTHORIZED", "Vui lòng đăng nhập", 401)
    claims = decode_jwt(cred.credentials, "access")
    user = db.get(User, uuid.UUID(claims["sub"]))
    if user is None or user.status == "LOCKED":
        raise AppError("UNAUTHORIZED", "Vui lòng đăng nhập", 401)
    return user


def active_user(user: User = Depends(current_user)) -> User:
    if user.status != "ACTIVE":
        raise AppError("KYC_REQUIRED", "Vui lòng hoàn tất xác thực eKYC", 403)
    return user
