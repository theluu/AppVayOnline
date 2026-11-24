import pytest
from pydantic import ValidationError

from app.config import Settings


def test_defaults_to_prod_when_app_env_unset(monkeypatch):
    monkeypatch.delenv("APP_ENV", raising=False)
    s = Settings(_env_file=None, jwt_secret="x" * 40)
    assert s.app_env == "prod" and not s.is_dev


def test_prod_refuses_default_jwt_secret(monkeypatch):
    monkeypatch.delenv("JWT_SECRET", raising=False)
    with pytest.raises(ValidationError):
        Settings(_env_file=None, app_env="prod")
