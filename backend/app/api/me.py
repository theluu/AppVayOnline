from typing import Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.api.deps import current_user
from app.db import get_db
from app.models.user import User
from app.schemas.profile import ProfileOut

router = APIRouter(prefix="/me", tags=["profile"])
meta_router = APIRouter(prefix="/meta", tags=["meta"])


class ProfilePatch(BaseModel):
    email: EmailStr | None = None
    address: str | None = None
    language: Literal["vi", "en"] | None = None


@router.get("", response_model=ProfileOut)
def get_me(user: User = Depends(current_user)):
    return ProfileOut.from_user(user)


@router.patch("", response_model=ProfileOut)
def patch_me(body: ProfilePatch, user: User = Depends(current_user), db: Session = Depends(get_db)):
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(user, k, v)
    db.add(user)
    db.commit()
    return ProfileOut.from_user(user)


@meta_router.get("/contact")
def contact():
    # Thông tin liên hệ SNF (fake cho đến khi có dữ liệu thật)
    return {
        "hotline": "1900 6868",
        "email": "cskh@snf.vn",
        "address": "Tầng 10, 123 Nguyễn Huệ, Quận 1, TP. HCM",
        "website": "https://snf.vn",
        "working_hours": "08:00 - 17:30, Thứ 2 - Thứ 7",
    }
