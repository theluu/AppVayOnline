import uuid

from sqlalchemy import Float, ForeignKey, JSON, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, IdMixin, TimestampMixin


class KycSubmission(IdMixin, TimestampMixin, Base):
    __tablename__ = "kyc_submissions"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    front_key: Mapped[str] = mapped_column(String(255))
    back_key: Mapped[str] = mapped_column(String(255))
    selfie_key: Mapped[str] = mapped_column(String(255))
    extracted: Mapped[dict | None] = mapped_column(JSON)
    face_score: Mapped[float | None] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(20), default="PROCESSING")
