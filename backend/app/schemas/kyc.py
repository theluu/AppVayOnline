import uuid
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class IdCardIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=255)
    dob: date
    gender: Literal["Nam", "Nữ"]
    id_number: str = Field(pattern=r"^\d{9}$|^\d{12}$")
    issue_date: date
    issue_place: str
    hometown: str
    address: str


class KycOut(BaseModel):
    id: uuid.UUID
    status: str
    face_score: float | None
    extracted: dict | None
