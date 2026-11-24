import uuid
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session

from app.api.deps import current_user
from app.db import get_db
from app.models.user import User
from app.schemas.contracts import ContractDetail, ContractList, SignConfirm, SignStart, SignStartOut
from app.schemas.loans import ContractOut
from app.services import contract_document
from app.services import contracts as svc
from app.services.schedule import build_schedule

router = APIRouter(prefix="/contracts", tags=["contracts"])

Status = Literal["UNSIGNED", "PENDING_APPROVAL", "ACTIVE", "SETTLED", "CANCELLED"]


def detail(c) -> ContractDetail:
    if c.installments:
        schedule = [i.__dict__ for i in c.installments]
    else:  # chưa giải ngân: lịch dự kiến
        schedule = [d.__dict__ for d in build_schedule(c.amount, c.term_months, c.monthly_rate, date.today(), c.payment_day)]
    return ContractDetail(
        **ContractOut.of(c).model_dump(), econtract_ref=c.econtract_ref,
        document_url=f"/api/v1/contracts/{c.id}/document", schedule=schedule,
    )


@router.get("", response_model=ContractList)
def list_contracts(status: Status | None = None, user: User = Depends(current_user), db: Session = Depends(get_db)):
    items, counts = svc.list_contracts(db, user, status)
    return ContractList(items=[ContractOut.of(c) for c in items], counts=counts)


@router.get("/{contract_id}", response_model=ContractDetail)
def get_contract(contract_id: uuid.UUID, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return detail(svc.get_owned(db, user, contract_id))


@router.get("/{contract_id}/document", response_class=HTMLResponse)
def document(contract_id: uuid.UUID, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return contract_document.render(svc.get_owned(db, user, contract_id), user)


@router.post("/{contract_id}/sign/start", response_model=SignStartOut)
def sign_start(contract_id: uuid.UUID, body: SignStart, user: User = Depends(current_user), db: Session = Depends(get_db)):
    c = svc.get_owned(db, user, contract_id)
    return svc.start_signing(db, user, c, body.signature_png_b64, body.face_png_b64, body.device_id)


@router.post("/{contract_id}/sign/confirm", response_model=ContractDetail)
def sign_confirm(contract_id: uuid.UUID, body: SignConfirm, user: User = Depends(current_user), db: Session = Depends(get_db)):
    c = svc.get_owned(db, user, contract_id)
    return detail(svc.confirm_signing(db, user, c, body.otp, body.challenge_id))


@router.post("/{contract_id}/cancel", response_model=ContractDetail)
def cancel(contract_id: uuid.UUID, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return detail(svc.cancel(db, svc.get_owned(db, user, contract_id)))
