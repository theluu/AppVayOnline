import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import BigInteger, Date, DateTime, ForeignKey, Integer, JSON, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, IdMixin, TimestampMixin


class LoanProduct(IdMixin, TimestampMixin, Base):
    __tablename__ = "loan_products"

    code: Mapped[str] = mapped_column(String(30), unique=True)
    name: Mapped[str] = mapped_column(String(100))
    name_en: Mapped[str] = mapped_column(String(100))
    icon: Mapped[str] = mapped_column(String(30))
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    min_amount: Mapped[int] = mapped_column(BigInteger)
    max_amount: Mapped[int] = mapped_column(BigInteger)
    max_term_months: Mapped[int] = mapped_column(Integer)
    monthly_rate: Mapped[Decimal] = mapped_column(Numeric(6, 4))


class Bank(IdMixin, Base):
    __tablename__ = "banks"

    code: Mapped[str] = mapped_column(String(20), unique=True)
    short_name: Mapped[str] = mapped_column(String(50))
    name: Mapped[str] = mapped_column(String(255))


CONTRACT_STATUSES = ("UNSIGNED", "PENDING_APPROVAL", "ACTIVE", "SETTLED", "CANCELLED")


class Contract(IdMixin, TimestampMixin, Base):
    __tablename__ = "contracts"

    code: Mapped[str] = mapped_column(String(9), unique=True)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    product_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("loan_products.id"))
    amount: Mapped[int] = mapped_column(BigInteger)
    term_months: Mapped[int] = mapped_column(Integer)
    payment_day: Mapped[int] = mapped_column(Integer)
    monthly_rate: Mapped[Decimal] = mapped_column(Numeric(6, 4))
    staff_code: Mapped[str | None] = mapped_column(String(30))
    bank_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("banks.id"))
    account_number: Mapped[str] = mapped_column(String(30))
    attachment_keys: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(20), default="UNSIGNED", index=True)
    signature_key: Mapped[str | None] = mapped_column(String(255))
    face_key: Mapped[str | None] = mapped_column(String(255))
    signed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    settled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    econtract_ref: Mapped[str | None] = mapped_column(String(64))

    product: Mapped[LoanProduct] = relationship(lazy="joined")
    bank: Mapped[Bank] = relationship(lazy="joined")
    installments: Mapped[list["Installment"]] = relationship(
        back_populates="contract", order_by="Installment.seq", cascade="all, delete-orphan"
    )


class Installment(IdMixin, Base):
    __tablename__ = "installments"

    contract_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("contracts.id", ondelete="CASCADE"), index=True)
    seq: Mapped[int] = mapped_column(Integer)
    due_date: Mapped[date] = mapped_column(Date, index=True)
    principal: Mapped[int] = mapped_column(BigInteger)
    interest: Mapped[int] = mapped_column(BigInteger)
    amount: Mapped[int] = mapped_column(BigInteger)
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    contract: Mapped[Contract] = relationship(back_populates="installments")
