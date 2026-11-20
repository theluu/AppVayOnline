"""Seed dữ liệu tham chiếu (giả lập dữ liệu từ SNF core)."""
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.loan import Bank, LoanProduct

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


if __name__ == "__main__":
    from app.db import SessionLocal

    with SessionLocal() as s:
        seed_reference_data(s)
    print("Seeded reference data")
