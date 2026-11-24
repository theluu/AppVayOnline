import pyotp

from app.models.user import User
from app.services.smart_otp import MAX_SMART_OTP_FAILURES, active_device, verify_smart_otp
from tests.helpers import auth, otp_verified_token, signup

PIN = "123456"


def _with_pin(client):
    t = signup(client)
    client.post("/api/v1/me/pin", json={"pin": PIN}, headers=auth(t))
    return t


def _activate(client, t, pin=PIN):
    return client.post("/api/v1/me/smart-otp/activate", json={"device_id": "dev-1", "pin": pin}, headers=auth(t))


def test_pin_locks_after_5_wrong_attempts_until_reset(client):
    t = _with_pin(client)
    for _ in range(5):
        assert _activate(client, t, "999999").json()["error"]["code"] == "PIN_INVALID"
    assert _activate(client, t).json()["error"]["code"] == "PIN_LOCKED"

    token = otp_verified_token(client, "/api/v1/me/pin/forgot", headers=auth(t))
    r = client.post("/api/v1/me/pin/reset", json={"verified_token": token, "new_pin": "654321"}, headers=auth(t))
    assert r.status_code == 204
    assert _activate(client, t, "654321").status_code == 200


def test_correct_pin_resets_failure_count(client):
    t = _with_pin(client)
    for _ in range(4):
        _activate(client, t, "999999")
    assert _activate(client, t).status_code == 200
    for _ in range(4):
        _activate(client, t, "999999")
    assert _activate(client, t).status_code == 200


def test_smart_otp_code_cannot_be_replayed(client, db):
    t = _with_pin(client)
    secret = _activate(client, t).json()["secret"]
    user = db.query(User).one()
    code = pyotp.TOTP(secret).now()
    assert verify_smart_otp(db, user, "dev-1", code) is True
    assert verify_smart_otp(db, user, "dev-1", code) is False


def test_smart_otp_deactivated_after_too_many_failures(client, db):
    t = _with_pin(client)
    _activate(client, t)
    user = db.query(User).one()
    for _ in range(MAX_SMART_OTP_FAILURES):
        assert verify_smart_otp(db, user, "dev-1", "000000") is False
    assert active_device(db, user) is None
