import uuid

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import current_user
from app.db import get_db
from app.models.user import User
from app.schemas.kyc import IdCardIn, KycOut
from app.schemas.profile import ProfileOut
from app.services import kyc as kyc_svc

router = APIRouter(prefix="/kyc", tags=["kyc"])


@router.post("", response_model=KycOut)
async def submit_kyc(
    front: UploadFile = File(...),
    back: UploadFile = File(...),
    selfie: UploadFile = File(...),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    sub = kyc_svc.submit(db, user, await front.read(), await back.read(), await selfie.read())
    return KycOut(id=sub.id, status=sub.status, face_score=sub.face_score, extracted=sub.extracted)


@router.post("/{kyc_id}/confirm", response_model=ProfileOut)
def confirm_kyc(kyc_id: uuid.UUID, body: IdCardIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return ProfileOut.from_user(kyc_svc.confirm(db, user, kyc_id, body))
