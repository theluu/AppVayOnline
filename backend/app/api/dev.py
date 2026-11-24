"""Endpoint mô phỏng hệ thống SNF (chỉ bật khi APP_ENV=dev|test)."""
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.errors import AppError
from app.models.loan import Contract, Installment
from app.services import contracts as svc

router = APIRouter(prefix="/dev", tags=["dev"])


@router.post("/contracts/{contract_id}/approve")
def approve(contract_id: uuid.UUID, db: Session = Depends(get_db)):
    c = db.get(Contract, contract_id)
    if c is None:
        raise AppError("NOT_FOUND", "Không tìm thấy hợp đồng", 404)
    svc.approve(db, c)
    return {"status": c.status, "installments": len(c.installments)}


@router.post("/installments/{installment_id}/pay")
def pay(installment_id: uuid.UUID, db: Session = Depends(get_db)):
    inst = db.get(Installment, installment_id)
    if inst is None:
        raise AppError("NOT_FOUND", "Không tìm thấy kỳ thanh toán", 404)
    svc.pay_installment(db, inst)
    return {"paid_at": inst.paid_at, "contract_status": inst.contract.status}
