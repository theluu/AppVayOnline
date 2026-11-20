from datetime import date, timedelta

from app.models.loan import Contract, Installment

DUE_SOON_DAYS = 3


def next_unpaid(c: Contract) -> Installment | None:
    return next((i for i in c.installments if i.paid_at is None), None)


def installment_status(i: Installment, today: date) -> str:
    if i.paid_at is not None:
        return "PAID"
    if i.due_date < today:
        return "OVERDUE"
    if i.due_date <= today + timedelta(days=DUE_SOON_DAYS):
        return "DUE_SOON"
    return "UPCOMING"


def remaining_principal(c: Contract) -> int:
    return sum(i.principal for i in c.installments if i.paid_at is None)
