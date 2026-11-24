import uuid

from sqlalchemy.orm import Session

from app.errors import AppError
from app.integrations.ekyc import ekyc_provider
from app.integrations.storage import get_storage
from app.models.kyc import KycSubmission
from app.models.user import User
from app.schemas.kyc import IdCardIn

FACE_THRESHOLD = 0.8


def _require_pending(user: User) -> None:
    # Danh tính đã xác thực là căn cứ của hợp đồng đã ký: không cho eKYC lại sau khi kích hoạt.
    if user.status != "PENDING_KYC":
        raise AppError("INVALID_STATE", "Tài khoản đã được xác thực eKYC", 409)


def submit(db: Session, user: User, front: bytes, back: bytes, selfie: bytes) -> KycSubmission:
    _require_pending(user)
    st = get_storage()
    sub = KycSubmission(
        user_id=user.id,
        front_key=st.save(f"kyc/{user.id}", front, "jpg"),
        back_key=st.save(f"kyc/{user.id}", back, "jpg"),
        selfie_key=st.save(f"kyc/{user.id}", selfie, "jpg"),
    )
    sub.face_score = ekyc_provider.face_match(selfie, front)
    if sub.face_score < FACE_THRESHOLD:
        sub.status = "REJECTED"
        db.add(sub)
        db.commit()
        raise AppError("FACE_MISMATCH", "Khuôn mặt không khớp với ảnh CCCD", 422)
    sub.extracted = ekyc_provider.extract_id(front, back).to_dict()
    sub.status = "EXTRACTED"
    db.add(sub)
    db.commit()
    return sub


def confirm(db: Session, user: User, kyc_id: uuid.UUID, data: IdCardIn) -> User:
    sub = db.get(KycSubmission, kyc_id)
    if sub is None or sub.user_id != user.id:
        raise AppError("NOT_FOUND", "Không tìm thấy hồ sơ eKYC", 404)
    _require_pending(user)
    if sub.status != "EXTRACTED":
        raise AppError("INVALID_STATE", "Hồ sơ eKYC không ở trạng thái chờ xác nhận", 409)
    sub.status = "CONFIRMED"
    user.full_name = data.full_name
    user.dob = data.dob
    user.gender = data.gender
    user.id_number = data.id_number
    user.id_issue_date = data.issue_date
    user.id_issue_place = data.issue_place
    user.hometown = data.hometown
    user.address = data.address
    user.status = "ACTIVE"
    db.add(user)
    db.commit()
    return user
