from datetime import datetime, timedelta, timezone

import pytest

from app.errors import AppError
from app.services.otp import create_otp, verify_otp
from tests.helpers import DEV_OTP, PHONE

T0 = datetime(2026, 11, 20, 8, 0, tzinfo=timezone.utc)


def test_otp_correct_code_verifies(db):
    ch = create_otp(db, PHONE, "SIGNUP", now=T0)
    assert verify_otp(db, ch.id, DEV_OTP, now=T0 + timedelta(seconds=10)).verified_at


def test_otp_locked_after_five_wrong_attempts(db):
    ch = create_otp(db, PHONE, "SIGNUP", now=T0)
    for _ in range(5):
        with pytest.raises(AppError) as e:
            verify_otp(db, ch.id, "000000", now=T0)
        assert e.value.code == "OTP_INVALID"
    with pytest.raises(AppError) as e:
        verify_otp(db, ch.id, DEV_OTP, now=T0)
    assert e.value.code == "OTP_LOCKED"


def test_otp_expires_after_300_seconds(db):
    ch = create_otp(db, PHONE, "SIGNUP", now=T0)
    with pytest.raises(AppError) as e:
        verify_otp(db, ch.id, DEV_OTP, now=T0 + timedelta(seconds=301))
    assert e.value.code == "OTP_EXPIRED"


def test_otp_cannot_be_reused(db):
    ch = create_otp(db, PHONE, "SIGNUP", now=T0)
    verify_otp(db, ch.id, DEV_OTP, now=T0)
    with pytest.raises(AppError) as e:
        verify_otp(db, ch.id, DEV_OTP, now=T0)
    assert e.value.code == "OTP_USED"
