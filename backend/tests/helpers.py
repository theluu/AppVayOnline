DEV_OTP = "123456"
PHONE = "0912345678"
PASSWORD = "Snf12345"


def signup(client, phone=PHONE, email="a@example.com", password=PASSWORD):
    r = client.post("/api/v1/auth/signup/start", json={"phone": phone, "email": email})
    assert r.status_code == 200, r.text
    cid = r.json()["challenge_id"]
    r = client.post("/api/v1/auth/otp/verify", json={"challenge_id": cid, "code": DEV_OTP})
    assert r.status_code == 200, r.text
    r = client.post(
        "/api/v1/auth/signup/complete",
        json={"verified_token": r.json()["verified_token"], "password": password},
    )
    assert r.status_code == 200, r.text
    return r.json()


def auth(tokens) -> dict:
    return {"Authorization": f"Bearer {tokens['access_token']}"}


def login(client, phone=PHONE, password=PASSWORD, device_id="dev-1"):
    return client.post(
        "/api/v1/auth/login", json={"phone": phone, "password": password, "device_id": device_id}
    )


def otp_verified_token(client, start_path, phone=PHONE, headers=None):
    body = {"phone": phone} if headers is None else {}
    r = client.post(start_path, json=body, headers=headers or {})
    assert r.status_code == 200, r.text
    r = client.post(
        "/api/v1/auth/otp/verify", json={"challenge_id": r.json()["challenge_id"], "code": DEV_OTP}
    )
    assert r.status_code == 200, r.text
    return r.json()["verified_token"]
