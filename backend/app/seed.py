"""Seed dữ liệu tham chiếu (giả lập dữ liệu từ SNF core)."""
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.loan import Bank, Contract, LoanProduct
from app.models.user import User

PRODUCTS = [
    ("STUDENT", "Gói vay Sinh viên", "Student loan", "student", 1_000_000, 30_000_000, 24, "0.0150"),
    ("WORKER", "Gói vay Người đi làm", "Salaried loan", "worker", 1_000_000, 100_000_000, 36, "0.0130"),
    ("DRIVER", "Gói vay Tài xế công nghệ", "Ride-hailing driver loan", "driver", 1_000_000, 50_000_000, 24, "0.0140"),
    ("HOUSEHOLD", "Gói vay Hộ kinh doanh", "Household business loan", "household", 5_000_000, 300_000_000, 48, "0.0120"),
    ("ENTERPRISE", "Gói vay Doanh nghiệp", "Enterprise loan", "enterprise", 10_000_000, 1_000_000_000, 60, "0.0110"),
]

BANKS = [
    ("VCB", "Vietcombank", "Ngân hàng TMCP Ngoại thương Việt Nam"),
    ("CTG", "VietinBank", "Ngân hàng TMCP Công thương Việt Nam"),
    ("BIDV", "BIDV", "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam"),
    ("AGR", "Agribank", "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam"),
    ("TCB", "Techcombank", "Ngân hàng TMCP Kỹ thương Việt Nam"),
    ("MB", "MB Bank", "Ngân hàng TMCP Quân đội"),
    ("ACB", "ACB", "Ngân hàng TMCP Á Châu"),
    ("VPB", "VPBank", "Ngân hàng TMCP Việt Nam Thịnh Vượng"),
    ("STB", "Sacombank", "Ngân hàng TMCP Sài Gòn Thương Tín"),
    ("TPB", "TPBank", "Ngân hàng TMCP Tiên Phong"),
]


def seed_reference_data(db: Session) -> None:
    existing = {p.code for p in db.query(LoanProduct).all()}
    for i, (code, name, name_en, icon, mn, mx, term, rate) in enumerate(PRODUCTS):
        if code not in existing:
            db.add(LoanProduct(code=code, name=name, name_en=name_en, icon=icon, sort_order=i,
                               min_amount=mn, max_amount=mx, max_term_months=term, monthly_rate=Decimal(rate)))
    existing_banks = {b.code for b in db.query(Bank).all()}
    for code, short, name in BANKS:
        if code not in existing_banks:
            db.add(Bank(code=code, short_name=short, name=name))
    db.commit()


DEMO_PHONE = "0912345678"
DEMO_PASSWORD = "Snf12345"
DEMO_PIN = "123456"


def seed_demo(db: Session) -> User:
    """User demo ACTIVE (đã eKYC, có PIN) + 1 hợp đồng ở mỗi trạng thái. Chạy lại không tạo trùng."""
    from app.schemas.loans import ApplicationIn
    from app.services import contracts as csvc
    from app.services import loans as lsvc
    from app.services.auth import create_user
    from app.services.security import hash_secret

    user = db.query(User).filter(User.phone == DEMO_PHONE).one_or_none()
    if user is not None:
        return user
    user = create_user(db, DEMO_PHONE, "demo@snf.vn", DEMO_PASSWORD)
    user.status = "ACTIVE"
    user.pin_hash = hash_secret(DEMO_PIN)
    user.full_name = "Nguyễn Văn An"
    user.dob = date(1995, 5, 12)
    user.gender = "Nam"
    user.id_number = "079095001234"
    user.id_issue_date = date(2021, 6, 1)
    user.id_issue_place = "Cục Cảnh sát QLHC về TTXH"
    user.hometown = "Hà Nội"
    user.address = "12 Lê Lợi, Phường Bến Nghé, Quận 1, TP. HCM"
    db.commit()

    products = {p.code: p for p in db.query(LoanProduct).all()}
    bank = db.query(Bank).filter(Bank.code == "VCB").one()

    def new(code: str, amount: int, term: int, day: int) -> Contract:
        return lsvc.apply(db, user, ApplicationIn(
            product_id=products[code].id, amount=amount, term_months=term, payment_day=day,
            bank_id=bank.id, account_number="0071000123456",
        ))

    def sign(c: Contract) -> None:
        c.status = "PENDING_APPROVAL"
        c.signed_at = datetime.now(timezone.utc)
        db.commit()
        csvc.on_status_changed(db, c)

    today = date.today()
    new("WORKER", 20_000_000, 12, 10)  # UNSIGNED

    pending = new("STUDENT", 10_000_000, 6, 15)
    sign(pending)

    active = new("DRIVER", 30_000_000, 12, min(28, (today + timedelta(days=3)).day))
    sign(active)
    csvc.approve(db, active, today=today - timedelta(days=62))
    for inst in active.installments:
        if inst.due_date < today:
            csvc.pay_installment(db, inst)

    settled = new("WORKER", 5_000_000, 3, 5)
    sign(settled)
    csvc.approve(db, settled, today=today - timedelta(days=120))
    for inst in list(settled.installments):
        csvc.pay_installment(db, inst)

    cancelled = new("HOUSEHOLD", 50_000_000, 24, 20)
    csvc.cancel(db, cancelled)
    return user


if __name__ == "__main__":
    import sys

    from app.db import SessionLocal

    with SessionLocal() as s:
        seed_reference_data(s)
        print("Seeded reference data")
        if "--demo" in sys.argv[1:]:
            seed_demo(s)
            print(f"Seeded demo user {DEMO_PHONE} / {DEMO_PASSWORD}, PIN {DEMO_PIN}")
