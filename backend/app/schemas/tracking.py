import uuid
from datetime import date, datetime

from pydantic import BaseModel

from app.schemas.contracts import ContractDetail
from app.schemas.loans import ContractOut


class DueOut(BaseModel):
    installment_id: uuid.UUID
    seq: int
    due_date: date
    amount: int


class LoanSummary(ContractOut):
    next_due: DueOut | None
    remaining_principal: int
    paid_count: int


class LoanDetail(ContractDetail):
    next_due: DueOut | None
    due_soon_notice: DueOut | None
    remaining_principal: int


class ScheduleRow(BaseModel):
    id: uuid.UUID
    seq: int
    due_date: date
    principal: int
    interest: int
    amount: int
    paid_at: datetime | None
    status: str


class PaymentInfo(BaseModel):
    bank_name: str
    account_number: str
    account_name: str
    transfer_content: str
    amount: int
    due_date: date | None


class NotificationOut(BaseModel):
    id: uuid.UUID
    type: str
    title: str
    body: str
    data: dict
    read_at: datetime | None
    created_at: datetime


class NotificationPage(BaseModel):
    items: list[NotificationOut]
    page: int
    has_more: bool
