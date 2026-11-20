from fastapi import APIRouter, FastAPI

from app.errors import install_error_handlers


def create_app() -> FastAPI:
    app = FastAPI(title="SNF Smart Credit API", version="0.1.0")
    install_error_handlers(app)

    api = APIRouter(prefix="/api/v1")

    @api.get("/health")
    def health():
        return {"status": "ok"}

    app.include_router(api)
    return app


app = create_app()
