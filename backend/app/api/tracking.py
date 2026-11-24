import uuid
from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.contracts import detail
from app.api.deps import current_user
from app.db import get_db
from app.errors import AppError
from app.models.loan import Contract
from app.models.notification import Notification
from app.models.user import User
from app.schemas.loans import ContractOut
from app.schemas.tracking import (
    DueOut, LoanDetail, LoanSummary, NotificationOut, NotificationPage, PaymentInfo, ScheduleRow,
)
from app.services import contracts as contract_svc
from app.services.notifications import mark_read
from app.services.tracking import DUE_SOON_DAYS, installment_status, next_unpaid, remaining_principal

router = APIRouter(tags=["tracking"])

TRACKED = ("ACTIVE", "SETTLED")
SNF_ACCOUNT = {"bank_name": "Vietcombank", "account_number": "0071000123456", "account_name": "CONG TY TAI CHINH SNF"}


def _due(c: Contract) -> DueOut | None:
    i = next_unpaid(c)
    return DueOut(installment_id=i.id, seq=i.seq, due_date=i.due_date, amount=i.amount) if i else None


def _tracked(db: Session, user: User, loan_id: uuid.UUID) -> Contract:
    c = contract_svc.get_owned(db, user, loan_id)
    if c.status not in TRACKED:
        raise AppError("NOT_FOUND", "Không tìm thấy khoản vay", 404)
    return c


@router.get("/loans", response_model=list[LoanSummary])
def loans(user: User = Depends(current_user), db: Session = Depends(get_db)):
    cs = (
        db.query(Contract).filter(Contract.user_id == user.id, Contract.status.in_(TRACKED))
        .order_by(Contract.approved_at.desc()).all()
    )
    return [
        LoanSummary(
            **ContractOut.of(c).model_dump(), next_due=_due(c), remaining_principal=remaining_principal(c),
            paid_count=sum(i.paid_at is not None for i in c.installments),
        )
        for c in cs
    ]


@router.get("/loans/{loan_id}", response_model=LoanDetail)
def loan(loan_id: uuid.UUID, user: User = Depends(current_user), db: Session = Depends(get_db)):
    c = _tracked(db, user, loan_id)
    nd = _due(c)
    soon = nd if nd and nd.due_date <= date.today() + timedelta(days=DUE_SOON_DAYS) else None
    return LoanDetail(**detail(c).model_dump(), next_due=nd, due_soon_notice=soon,
                      remaining_principal=remaining_principal(c))


@router.get("/loans/{loan_id}/schedule", response_model=list[ScheduleRow])
def schedule(loan_id: uuid.UUID, user: User = Depends(current_user), db: Session = Depends(get_db)):
    c = _tracked(db, user, loan_id)
    today = date.today()
    return [
        ScheduleRow(id=i.id, seq=i.seq, due_date=i.due_date, principal=i.principal, interest=i.interest,
                    amount=i.amount, paid_at=i.paid_at, status=installment_status(i, today))
        for i in c.installments
    ]


@router.get("/loans/{loan_id}/payment-info", response_model=PaymentInfo)
def payment_info(loan_id: uuid.UUID, user: User = Depends(current_user), db: Session = Depends(get_db)):
    c = _tracked(db, user, loan_id)
    nd = _due(c)
    return PaymentInfo(**SNF_ACCOUNT, transfer_content=f"{c.code} {user.phone}",
                       amount=nd.amount if nd else 0, due_date=nd.due_date if nd else None)


PAGE_SIZE = 20


@router.get("/notifications", response_model=NotificationPage)
def notifications(page: int = Query(1, ge=1), user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Notification).filter(Notification.user_id == user.id)
        .order_by(Notification.created_at.desc()).offset((page - 1) * PAGE_SIZE).limit(PAGE_SIZE + 1).all()
    )
    items = [NotificationOut.model_validate(n, from_attributes=True) for n in rows[:PAGE_SIZE]]
    return NotificationPage(items=items, page=page, has_more=len(rows) > PAGE_SIZE)


@router.get("/notifications/unread-count")
def unread_count(user: User = Depends(current_user), db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.user_id == user.id, Notification.read_at.is_(None)).count()
    return {"count": n}


@router.post("/notifications/read-all", status_code=204)
def read_all(user: User = Depends(current_user), db: Session = Depends(get_db)):
    mark_read(db, user.id)


@router.post("/notifications/{nid}/read", status_code=204)
def read_one(nid: uuid.UUID, user: User = Depends(current_user), db: Session = Depends(get_db)):
    mark_read(db, user.id, nid)
