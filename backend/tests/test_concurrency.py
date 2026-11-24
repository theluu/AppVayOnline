from concurrent.futures import ThreadPoolExecutor

from app.db import SessionLocal
from app.errors import AppError
from app.models.otp import OtpChallenge
from app.services.otp import MAX_ATTEMPTS, create_otp, verify_otp


def test_parallel_wrong_otps_cannot_exceed_attempt_limit(db):
    cid = create_otp(db, "0900000001", "SIGNUP").id

    def attempt(_):
        with SessionLocal() as s:
            try:
                verify_otp(s, cid, "000000")
            except AppError as e:
                return e.code

    with ThreadPoolExecutor(8) as ex:
        codes = list(ex.map(attempt, range(8)))

    assert codes.count("OTP_INVALID") == MAX_ATTEMPTS
    db.expire_all()
    assert db.get(OtpChallenge, cid).attempts == MAX_ATTEMPTS


def test_parallel_refresh_with_same_token_yields_one_session(client, monkeypatch):
    import time

    from app.models.session import RefreshToken
    from app.services import auth as auth_svc
    from app.services.auth import rotate_refresh
    from tests.helpers import signup

    raw = signup(client)["refresh_token"]
    original = auth_svc.issue_tokens

    def slow_issue(*a, **kw):  # mở rộng cửa sổ race giữa kiểm tra used_at và commit
        time.sleep(0.2)
        return original(*a, **kw)

    monkeypatch.setattr(auth_svc, "issue_tokens", slow_issue)

    def refresh(_):
        with SessionLocal() as s:
            try:
                rotate_refresh(s, raw)
                return "ok"
            except AppError as e:
                return e.code

    with ThreadPoolExecutor(6) as ex:
        results = list(ex.map(refresh, range(6)))

    assert results.count("ok") <= 1
    with SessionLocal() as s:
        live = s.query(RefreshToken).filter(RefreshToken.used_at.is_(None), RefreshToken.revoked_at.is_(None)).count()
    assert live <= 1
