import pyotp

from app.models.user import User
from app.services.smart_otp import verify_smart_otp
from tests.helpers import auth, signup


def test_smart_otp_activate_then_verify(client, db):
    t = signup(client)
    client.post("/api/v1/me/pin", json={"pin": "123456"}, headers=auth(t))
    r = client.post("/api/v1/me/smart-otp/activate", json={"device_id": "dev-1", "pin": "123456"}, headers=auth(t))
    assert r.status_code == 200
    body = r.json()
    assert body["period"] == 30 and body["digits"] == 6
    user = db.query(User).one()
    assert verify_smart_otp(db, user, "dev-1", pyotp.TOTP(body["secret"]).now()) is True
    assert verify_smart_otp(db, user, "dev-1", "000000") is False


def test_smart_otp_activate_wrong_pin(client):
    t = signup(client)
    client.post("/api/v1/me/pin", json={"pin": "123456"}, headers=auth(t))
    r = client.post("/api/v1/me/smart-otp/activate", json={"device_id": "dev-1", "pin": "999999"}, headers=auth(t))
    assert r.json()["error"]["code"] == "PIN_INVALID"


def test_smart_otp_deactivate(client, db):
    t = signup(client)
    client.post("/api/v1/me/pin", json={"pin": "123456"}, headers=auth(t))
    secret = client.post("/api/v1/me/smart-otp/activate", json={"device_id": "dev-1", "pin": "123456"}, headers=auth(t)).json()["secret"]
    assert client.post("/api/v1/me/smart-otp/deactivate", json={"pin": "123456"}, headers=auth(t)).status_code == 204
    user = db.query(User).one()
    assert verify_smart_otp(db, user, "dev-1", pyotp.TOTP(secret).now()) is False
