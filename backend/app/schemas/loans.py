import uuid
from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    code: str
    name: str
    name_en: str
    icon: str
    min_amount: int
    max_amount: int
    max_term_months: int
    monthly_rate: Decimal


class BankOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    code: str
    short_name: str
    name: str


class QuoteIn(BaseModel):
    product_id: uuid.UUID
    amount: int
    term_months: int = Field(ge=1)
    payment_day: int = Field(ge=1, le=28)


class InstallmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    seq: int
    due_date: date
    principal: int
    interest: int
    amount: int
    paid_at: datetime | None = None


class QuoteOut(BaseModel):
    monthly_payment: int
    total_payment: int
    total_interest: int
    first_due_date: date
    schedule: list[InstallmentOut]


class ApplicationIn(QuoteIn):
    bank_id: uuid.UUID
    account_number: str = Field(pattern=r"^\d{6,20}$")
    attachment_keys: list[str] = Field(default_factory=list, max_length=5)
    staff_code: str | None = Field(default=None, max_length=30)


class ContractOut(BaseModel):
    id: uuid.UUID
    code: str
    status: str
    product_code: str
    product_name: str
    amount: int
    term_months: int
    payment_day: int
    monthly_rate: Decimal
    bank_name: str
    account_number: str
    staff_code: str | None
    created_at: datetime
    signed_at: datetime | None
    approved_at: datetime | None

    @classmethod
    def of(cls, c) -> "ContractOut":
        return cls(
            id=c.id, code=c.code, status=c.status, product_code=c.product.code, product_name=c.product.name,
            amount=c.amount, term_months=c.term_months, payment_day=c.payment_day, monthly_rate=c.monthly_rate,
            bank_name=c.bank.short_name, account_number=c.account_number, staff_code=c.staff_code,
            created_at=c.created_at, signed_at=c.signed_at, approved_at=c.approved_at,
        )
