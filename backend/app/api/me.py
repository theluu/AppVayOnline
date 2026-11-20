from fastapi import APIRouter, Depends

from app.api.deps import current_user
from app.models.user import User
from app.schemas.profile import ProfileOut

router = APIRouter(prefix="/me", tags=["profile"])


@router.get("", response_model=ProfileOut)
def get_me(user: User = Depends(current_user)):
    return ProfileOut.from_user(user)
