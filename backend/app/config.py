from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "dev"
    database_url: str = "postgresql+psycopg://snf:snf@localhost:5433/snf"
    jwt_secret: str = "dev-secret-change-me-please-32bytes!!"
    access_ttl_seconds: int = 15 * 60
    refresh_ttl_seconds: int = 30 * 24 * 3600
    storage_dir: str = "storage"

    @property
    def is_dev(self) -> bool:
        return self.app_env in {"dev", "test"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
