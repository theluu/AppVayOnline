from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


DEV_JWT_SECRET = "dev-secret-change-me-please-32bytes!!"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "prod"  # dev/test phải bật tường minh qua APP_ENV
    database_url: str = "postgresql+psycopg://snf:snf@localhost:5433/snf"
    jwt_secret: str = DEV_JWT_SECRET
    access_ttl_seconds: int = 15 * 60
    refresh_ttl_seconds: int = 30 * 24 * 3600
    storage_dir: str = "storage"

    @model_validator(mode="after")
    def _require_real_secret(self) -> "Settings":
        if not self.is_dev and self.jwt_secret == DEV_JWT_SECRET:
            raise ValueError("JWT_SECRET must be set when APP_ENV is not dev/test")
        return self

    @property
    def is_dev(self) -> bool:
        return self.app_env in {"dev", "test"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
