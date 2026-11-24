from fastapi import APIRouter, FastAPI

from app.api import auth, contracts, dev, kyc, loans, me, security, tracking
from app.config import get_settings
from app.errors import install_error_handlers


def create_app() -> FastAPI:
    app = FastAPI(title="SNF Smart Credit API", version="0.1.0")
    install_error_handlers(app)

    api = APIRouter(prefix="/api/v1")

    @api.get("/health")
    def health():
        return {"status": "ok"}

    api.include_router(auth.router)
    api.include_router(me.router)
    api.include_router(me.meta_router)
    api.include_router(kyc.router)
    api.include_router(loans.router)
    api.include_router(contracts.router)
    api.include_router(tracking.router)
    if get_settings().is_dev:
        api.include_router(dev.router)
    api.include_router(security.router)
    app.include_router(api)
    return app


app = create_app()
