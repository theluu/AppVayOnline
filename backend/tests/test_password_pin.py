from tests.helpers import DEV_OTP, auth, login, otp_verified_token, signup


def test_forgot_and_reset_password(client):
    signup(client)
    vt = otp_verified_token(client, "/api/v1/auth/password/forgot")
    r = client.post("/api/v1/auth/password/reset", json={"verified_token": vt, "new_password": "NewPass99"})
    assert r.status_code == 204
    assert login(client, password="NewPass99").status_code == 200
    assert login(client).status_code == 401


def test_forgot_password_unknown_phone_does_not_leak(client):
    r = client.post("/api/v1/auth/password/forgot", json={"phone": "0999999999"})
    assert r.status_code == 200
    assert "challenge_id" in r.json()


def test_change_password_requires_old(client):
    t = signup(client)
    r = client.post("/api/v1/me/password", json={"old_password": "bad", "new_password": "NewPass99"}, headers=auth(t))
    assert r.status_code == 400
    assert r.json()["error"]["code"] == "INVALID_CREDENTIALS"
    r = client.post("/api/v1/me/password", json={"old_password": "Snf12345", "new_password": "NewPass99"}, headers=auth(t))
    assert r.status_code == 204


def test_create_and_change_pin(client):
    t = signup(client)
    assert client.post("/api/v1/me/pin", json={"pin": "123456"}, headers=auth(t)).status_code == 204
    r = client.post("/api/v1/me/pin", json={"pin": "654321"}, headers=auth(t))
    assert r.status_code == 409
    r = client.put("/api/v1/me/pin", json={"old_pin": "000000", "new_pin": "654321"}, headers=auth(t))
    assert r.json()["error"]["code"] == "PIN_INVALID"
    r = client.put("/api/v1/me/pin", json={"old_pin": "123456", "new_pin": "654321"}, headers=auth(t))
    assert r.status_code == 204


def test_pin_must_be_six_digits(client):
    t = signup(client)
    r = client.post("/api/v1/me/pin", json={"pin": "12a456"}, headers=auth(t))
    assert r.status_code == 422


def test_forgot_pin_reset(client):
    t = signup(client)
    client.post("/api/v1/me/pin", json={"pin": "123456"}, headers=auth(t))
    vt = otp_verified_token(client, "/api/v1/me/pin/forgot", headers=auth(t))
    r = client.post("/api/v1/me/pin/reset", json={"verified_token": vt, "new_pin": "111222"}, headers=auth(t))
    assert r.status_code == 204
    r = client.put("/api/v1/me/pin", json={"old_pin": "111222", "new_pin": "333444"}, headers=auth(t))
    assert r.status_code == 204


def test_device_biometric_flag(client):
    t = signup(client)
    r = client.put("/api/v1/me/devices/dev-1", json={"platform": "ios", "biometric_enabled": True}, headers=auth(t))
    assert r.status_code == 200
    assert r.json()["biometric_enabled"] is True
