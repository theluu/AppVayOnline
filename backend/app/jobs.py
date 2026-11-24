"""Background jobs. Chạy: uv run python -m app.jobs due-reminders"""
import sys
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.models.loan import Contract, Installment
from app.services.notifications import notify
from app.services.tracking import DUE_SOON_DAYS


def _vnd(n: int) -> str:
    return f"{n:,}".replace(",", ".") + "đ"


def send_due_reminders(db: Session, today: date) -> int:
    rows = (
        db.query(Installment, Contract)
        .join(Contract, Contract.id == Installment.contract_id)
        .filter(
            Contract.status == "ACTIVE",
            Installment.paid_at.is_(None),
            Installment.due_date >= today,
            Installment.due_date <= today + timedelta(days=DUE_SOON_DAYS),
        )
        .all()
    )
    sent = 0
    for inst, c in rows:
        n = notify(
            db, c.user_id, "DUE_SOON", "Sắp đến hạn thanh toán",
            f"Khoản vay {c.code} cần thanh toán {_vnd(inst.amount)} vào ngày {inst.due_date:%d/%m/%Y}.",
            data={"contract_id": str(c.id), "installment_id": str(inst.id)},
            dedupe_key=f"due:{inst.id}",
        )
        sent += n is not None
    return sent


if __name__ == "__main__":
    from app.db import SessionLocal

    if sys.argv[1:] != ["due-reminders"]:
        sys.exit("usage: python -m app.jobs due-reminders")
    with SessionLocal() as s:
        print(f"sent {send_due_reminders(s, date.today())} reminders")
