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


IMG = b"\x89PNG\r\n\x1a\nfake-image-bytes"


def kyc_files(selfie=IMG):
    return {
        "front": ("front.png", IMG, "image/png"),
        "back": ("back.png", IMG, "image/png"),
        "selfie": ("selfie.png", selfie, "image/png"),
    }


def active_user(client, phone=PHONE):
    """Signup + complete KYC; returns tokens."""
    t = signup(client, phone=phone)
    r = client.post("/api/v1/kyc", files=kyc_files(), headers=auth(t))
    assert r.status_code == 200, r.text
    k = r.json()
    r = client.post(f"/api/v1/kyc/{k['id']}/confirm", json=k["extracted"], headers=auth(t))
    assert r.status_code == 200, r.text
    return t


def product_id(client, code="STUDENT"):
    return next(p["id"] for p in client.get("/api/v1/loan-products").json() if p["code"] == code)


def bank_id(client):
    return client.get("/api/v1/banks").json()[0]["id"]


def apply_loan(client, t, amount=12_000_000, term_months=6, payment_day=20, code="STUDENT"):
    key = client.post("/api/v1/uploads", files={"file": ("a.png", IMG, "image/png")}, headers=auth(t)).json()["key"]
    return client.post(
        "/api/v1/loan-applications",
        json={
            "product_id": product_id(client, code),
            "amount": amount,
            "term_months": term_months,
            "payment_day": payment_day,
            "bank_id": bank_id(client),
            "account_number": "0123456789",
            "attachment_keys": [key],
        },
        headers=auth(t),
    )


B64_IMG = "iVBORw0KGgpmYWtlLWltYWdlLWJ5dGVz"  # base64 of IMG


def sign_contract(client, t, cid, otp=DEV_OTP):
    r = client.post(f"/api/v1/contracts/{cid}/sign/start",
                    json={"signature_png_b64": B64_IMG, "face_png_b64": B64_IMG}, headers=auth(t))
    assert r.status_code == 200, r.text
    return client.post(f"/api/v1/contracts/{cid}/sign/confirm",
                       json={"challenge_id": r.json()["challenge_id"], "otp": otp}, headers=auth(t))


def active_contract(client, t):
    cid = apply_loan(client, t).json()["id"]
    assert sign_contract(client, t, cid).status_code == 200
    r = client.post(f"/api/v1/dev/contracts/{cid}/approve")
    assert r.status_code == 200, r.text
    return cid
