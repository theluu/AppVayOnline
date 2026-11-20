from app.models.user import User
from tests.helpers import DEV_OTP, PHONE, signup


def test_signup_happy_path_creates_pending_kyc_user(client, db):
    tokens = signup(client)
    assert tokens["access_token"] and tokens["refresh_token"]
    user = db.query(User).filter_by(phone=PHONE).one()
    assert user.status == "PENDING_KYC"
    assert user.password_hash and user.password_hash != "Snf12345"
    assert user.customer_code.startswith("KH") and len(user.customer_code) == 11


def test_signup_existing_phone_returns_409(client):
    signup(client)
    r = client.post("/api/v1/auth/signup/start", json={"phone": PHONE, "email": "b@example.com"})
    assert r.status_code == 409
    assert r.json()["error"]["code"] == "PHONE_EXISTS"


def test_signup_bad_phone_returns_422(client):
    r = client.post("/api/v1/auth/signup/start", json={"phone": "12345", "email": "a@example.com"})
    assert r.status_code == 422


def test_signup_weak_password_returns_422(client):
    r = client.post("/api/v1/auth/signup/start", json={"phone": PHONE, "email": "a@example.com"})
    cid = r.json()["challenge_id"]
    vt = client.post("/api/v1/auth/otp/verify", json={"challenge_id": cid, "code": DEV_OTP}).json()
    r = client.post(
        "/api/v1/auth/signup/complete",
        json={"verified_token": vt["verified_token"], "password": "abcdefgh"},
    )
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "WEAK_PASSWORD"


def test_signup_complete_rejects_garbage_token(client):
    r = client.post(
        "/api/v1/auth/signup/complete", json={"verified_token": "nope", "password": "Snf12345"}
    )
    assert r.status_code == 401
