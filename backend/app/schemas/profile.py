import uuid
from datetime import date

from pydantic import BaseModel

from app.models.user import User


class ProfileOut(BaseModel):
    id: uuid.UUID
    phone: str
    email: str | None
    status: str
    customer_code: str
    language: str
    has_pin: bool
    full_name: str | None
    dob: date | None
    gender: str | None
    id_number: str | None
    id_issue_date: date | None
    id_issue_place: str | None
    hometown: str | None
    address: str | None

    @classmethod
    def from_user(cls, u: User) -> "ProfileOut":
        return cls(
            id=u.id, phone=u.phone, email=u.email, status=u.status, customer_code=u.customer_code,
            language=u.language, has_pin=u.pin_hash is not None, full_name=u.full_name, dob=u.dob,
            gender=u.gender, id_number=u.id_number, id_issue_date=u.id_issue_date,
            id_issue_place=u.id_issue_place, hometown=u.hometown, address=u.address,
        )
