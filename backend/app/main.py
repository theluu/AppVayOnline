from fastapi import APIRouter, FastAPI

from app.api import auth
from app.errors import install_error_handlers


def create_app() -> FastAPI:
    app = FastAPI(title="SNF Smart Credit API", version="0.1.0")
    install_error_handlers(app)

    api = APIRouter(prefix="/api/v1")

    @api.get("/health")
    def health():
        return {"status": "ok"}

    api.include_router(auth.router)
    app.include_router(api)
    return app


app = create_app()
