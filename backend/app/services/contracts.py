import base64
import binascii
import uuid
from datetime import date, datetime, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.errors import AppError
from app.integrations.econtract import econtract_provider
from app.integrations.ekyc import ekyc_provider
from app.integrations.storage import get_storage
from app.models.loan import CONTRACT_STATUSES, Contract, Installment
from app.models.otp import OtpChallenge
from app.models.user import User
from app.services import smart_otp
from app.services.kyc import FACE_THRESHOLD
from app.services.otp import create_otp, verify_otp
from app.services.schedule import build_schedule


def _now() -> datetime:
    return datetime.now(timezone.utc)


def get_owned(db: Session, user: User, contract_id: uuid.UUID) -> Contract:
    c = db.get(Contract, contract_id)
    if c is None or c.user_id != user.id:
        raise AppError("NOT_FOUND", "Không tìm thấy hợp đồng", 404)
    return c


def _require(c: Contract, *statuses: str) -> None:
    if c.status not in statuses:
        raise AppError("INVALID_STATE", "Trạng thái hợp đồng không cho phép thao tác này", 409)


def list_contracts(db: Session, user: User, status: str | None) -> tuple[list[Contract], dict]:
    q = db.query(Contract).filter(Contract.user_id == user.id)
    rows = dict(
        db.query(Contract.status, func.count()).filter(Contract.user_id == user.id).group_by(Contract.status).all()
    )
    counts = {s: rows.get(s, 0) for s in CONTRACT_STATUSES}
    counts["ALL"] = sum(rows.values())
    if status:
        q = q.filter(Contract.status == status)
    return q.order_by(Contract.created_at.desc()).all(), counts


def _b64(data: str) -> bytes:
    try:
        return base64.b64decode(data, validate=True)
    except (binascii.Error, ValueError):
        raise AppError("INVALID_IMAGE", "Ảnh không hợp lệ", 422)


def start_signing(
    db: Session, user: User, c: Contract, signature_b64: str, face_b64: str, device_id: str | None = None
) -> dict:
    _require(c, "UNSIGNED")
    signature, face = _b64(signature_b64), _b64(face_b64)
    if not signature:
        raise AppError("SIGNATURE_REQUIRED", "Vui lòng ký tên", 422)
    if ekyc_provider.face_match(face, b"") < FACE_THRESHOLD:
        raise AppError("FACE_MISMATCH", "Khuôn mặt không khớp", 422)
    st = get_storage()
    c.signature_key = st.save(f"contracts/{c.id}", signature, "png")
    c.face_key = st.save(f"contracts/{c.id}", face, "png")
    db.commit()
    d = smart_otp.active_device(db, user)
    if d is not None and device_id is not None and d.device_id == device_id:
        return {"method": "SMART_OTP", "challenge_id": None}
    ch = create_otp(db, user.phone, "SIGN_CONTRACT", ref=str(c.id))
    return {"method": "SMS", "challenge_id": ch.id}


def confirm_signing(db: Session, user: User, c: Contract, otp: str, challenge_id: uuid.UUID | None) -> Contract:
    _require(c, "UNSIGNED")
    if not c.signature_key:
        raise AppError("INVALID_STATE", "Vui lòng ký và xác thực khuôn mặt trước", 409)
    if challenge_id is None:
        if not smart_otp.verify_smart_otp(db, user, None, otp):
            raise AppError("OTP_INVALID", "Mã OTP không chính xác", 400)
    else:
        ch = db.get(OtpChallenge, challenge_id)
        if ch is None or ch.purpose != "SIGN_CONTRACT" or ch.ref != str(c.id) or ch.phone != user.phone:
            raise AppError("OTP_NOT_FOUND", "Mã xác thực không tồn tại", 404)
        verify_otp(db, challenge_id, otp)
    st = get_storage()
    c.econtract_ref = econtract_provider.sign(c.code, st.load(c.signature_key), st.load(c.face_key))
    c.signed_at = _now()
    c.status = "PENDING_APPROVAL"
    db.commit()
    on_status_changed(db, c)
    return c


def cancel(db: Session, c: Contract) -> Contract:
    _require(c, "UNSIGNED", "PENDING_APPROVAL")
    c.status = "CANCELLED"
    c.cancelled_at = _now()
    db.commit()
    on_status_changed(db, c)
    return c


def approve(db: Session, c: Contract, today: date | None = None) -> Contract:
    """Mô phỏng SNF phê duyệt & giải ngân."""
    _require(c, "PENDING_APPROVAL")
    for d in build_schedule(c.amount, c.term_months, c.monthly_rate, today or date.today(), c.payment_day):
        c.installments.append(
            Installment(seq=d.seq, due_date=d.due_date, principal=d.principal, interest=d.interest, amount=d.amount)
        )
    c.status = "ACTIVE"
    c.approved_at = _now()
    db.commit()
    on_status_changed(db, c)
    return c


def pay_installment(db: Session, inst: Installment) -> Installment:
    if inst.paid_at is None:
        inst.paid_at = _now()
        c = inst.contract
        if all(i.paid_at is not None for i in c.installments):
            c.status = "SETTLED"
            c.settled_at = _now()
            db.commit()
            on_status_changed(db, c)
        db.commit()
    return inst


STATUS_MESSAGES = {
    "PENDING_APPROVAL": ("Đã ký hợp đồng", "Hợp đồng {code} đã ký thành công và đang chờ phê duyệt."),
    "ACTIVE": ("Khoản vay đã được giải ngân", "Hợp đồng {code} đã được phê duyệt và giải ngân."),
    "SETTLED": ("Đã tất toán khoản vay", "Hợp đồng {code} đã được tất toán. Cảm ơn bạn!"),
    "CANCELLED": ("Hợp đồng đã huỷ", "Hợp đồng {code} đã được huỷ."),
}


def on_status_changed(db: Session, c: Contract) -> None:
    from app.services.notifications import notify

    title, body = STATUS_MESSAGES[c.status]
    notify(
        db, c.user_id, "CONTRACT_STATUS", title, body.format(code=c.code),
        data={"contract_id": str(c.id), "status": c.status},
        dedupe_key=f"status:{c.id}:{c.status}",
    )
