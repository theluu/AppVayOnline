import secrets
import uuid
from datetime import date

from sqlalchemy.orm import Session

from app.errors import AppError
from app.models.loan import Bank, Contract, LoanProduct
from app.models.user import User
from app.schemas.loans import ApplicationIn, QuoteIn
from app.services.schedule import InstallmentDraft, build_schedule


def get_product(db: Session, product_id: uuid.UUID) -> LoanProduct:
    p = db.get(LoanProduct, product_id)
    if p is None:
        raise AppError("NOT_FOUND", "Không tìm thấy gói vay", 404)
    return p


def validate_terms(p: LoanProduct, amount: int, term_months: int) -> None:
    if not (p.min_amount <= amount <= p.max_amount):
        raise AppError(
            "INVALID_LOAN_AMOUNT",
            f"Số tiền vay phải từ {p.min_amount:,} đến {p.max_amount:,} đ".replace(",", "."),
            422,
        )
    if term_months > p.max_term_months:
        raise AppError("INVALID_TERM", f"Thời hạn vay tối đa {p.max_term_months} tháng", 422)


def quote(db: Session, body: QuoteIn, start: date | None = None) -> list[InstallmentDraft]:
    p = get_product(db, body.product_id)
    validate_terms(p, body.amount, body.term_months)
    return build_schedule(body.amount, body.term_months, p.monthly_rate, start or date.today(), body.payment_day)


def _new_code(db: Session) -> str:
    while True:
        code = "HD" + f"{secrets.randbelow(10**7):07d}"
        if not db.query(Contract.id).filter(Contract.code == code).first():
            return code


def apply(db: Session, user: User, body: ApplicationIn) -> Contract:
    p = get_product(db, body.product_id)
    validate_terms(p, body.amount, body.term_months)
    if db.get(Bank, body.bank_id) is None:
        raise AppError("NOT_FOUND", "Không tìm thấy ngân hàng", 404)
    prefix = f"uploads/{user.id}/"
    if any(not k.startswith(prefix) for k in body.attachment_keys):
        raise AppError("INVALID_ATTACHMENT", "Ảnh đính kèm không hợp lệ", 422)
    c = Contract(
        code=_new_code(db), user_id=user.id, product_id=p.id, amount=body.amount,
        term_months=body.term_months, payment_day=body.payment_day, monthly_rate=p.monthly_rate,
        staff_code=body.staff_code, bank_id=body.bank_id, account_number=body.account_number,
        attachment_keys=body.attachment_keys, status="UNSIGNED",
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return c
