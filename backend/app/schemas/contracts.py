import uuid

from pydantic import BaseModel

from app.schemas.loans import ContractOut, InstallmentOut


class ContractList(BaseModel):
    items: list[ContractOut]
    counts: dict[str, int]


class ContractDetail(ContractOut):
    econtract_ref: str | None
    document_url: str
    schedule: list[InstallmentOut]


class SignStart(BaseModel):
    signature_png_b64: str
    face_png_b64: str
    device_id: str | None = None  # Smart OTP chỉ dùng khi chính thiết bị này giữ secret


class SignStartOut(BaseModel):
    method: str
    challenge_id: uuid.UUID | None


class SignConfirm(BaseModel):
    otp: str
    challenge_id: uuid.UUID | None = None
