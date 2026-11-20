from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import active_user, current_user
from app.db import get_db
from app.errors import AppError
from app.integrations.storage import get_storage
from app.models.loan import Bank, LoanProduct
from app.models.user import User
from app.schemas.loans import ApplicationIn, BankOut, ContractOut, ProductOut, QuoteIn, QuoteOut
from app.services import loans as loan_svc

router = APIRouter(tags=["loans"])

MAX_UPLOAD = 10 * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg": "jpg", "image/png": "png", "application/pdf": "pdf"}


@router.get("/loan-products", response_model=list[ProductOut])
def products(db: Session = Depends(get_db)):
    return db.query(LoanProduct).order_by(LoanProduct.sort_order).all()


@router.get("/banks", response_model=list[BankOut])
def banks(db: Session = Depends(get_db)):
    return db.query(Bank).order_by(Bank.short_name).all()


@router.post("/loan-quote", response_model=QuoteOut)
def loan_quote(body: QuoteIn, db: Session = Depends(get_db)):
    rows = loan_svc.quote(db, body)
    total = sum(r.amount for r in rows)
    return QuoteOut(
        monthly_payment=rows[0].amount, total_payment=total, total_interest=total - body.amount,
        first_due_date=rows[0].due_date, schedule=[r.__dict__ for r in rows],
    )


@router.post("/uploads")
async def upload(file: UploadFile = File(...), user: User = Depends(current_user)):
    ext = ALLOWED_TYPES.get(file.content_type or "")
    if ext is None:
        raise AppError("INVALID_FILE_TYPE", "Chỉ hỗ trợ ảnh JPG/PNG hoặc PDF", 422)
    data = await file.read()
    if len(data) > MAX_UPLOAD:
        raise AppError("FILE_TOO_LARGE", "File tối đa 10MB", 422)
    return {"key": get_storage().save(f"uploads/{user.id}", data, ext)}


@router.post("/loan-applications", response_model=ContractOut, status_code=201)
def apply(body: ApplicationIn, user: User = Depends(active_user), db: Session = Depends(get_db)):
    return ContractOut.of(loan_svc.apply(db, user, body))
