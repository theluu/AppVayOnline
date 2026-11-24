import uuid

from sqlalchemy import BigInteger, Boolean, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, IdMixin, TimestampMixin


class Device(IdMixin, TimestampMixin, Base):
    __tablename__ = "devices"
    __table_args__ = (UniqueConstraint("user_id", "device_id"),)

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    device_id: Mapped[str] = mapped_column(String(100))
    platform: Mapped[str | None] = mapped_column(String(10))
    push_token: Mapped[str | None] = mapped_column(String(255))
    biometric_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    smart_otp_secret: Mapped[str | None] = mapped_column(String(64))
    smart_otp_failures: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    smart_otp_last_counter: Mapped[int | None] = mapped_column(BigInteger)
