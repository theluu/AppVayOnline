from tests.helpers import IMG, active_user, apply_loan, auth, bank_id, product_id, signup


def test_products_and_banks_seeded(client, seeded):
    products = client.get("/api/v1/loan-products").json()
    assert [p["code"] for p in products] == ["STUDENT", "WORKER", "DRIVER", "HOUSEHOLD", "ENTERPRISE"]
    assert products[0]["min_amount"] == 1_000_000
    assert len(client.get("/api/v1/banks").json()) >= 10


def test_quote(client, seeded):
    r = client.post("/api/v1/loan-quote", json={"product_id": product_id(client), "amount": 12_000_000, "term_months": 6, "payment_day": 20})
    assert r.status_code == 200
    body = r.json()
    assert len(body["schedule"]) == 6
    assert body["total_payment"] == sum(i["amount"] for i in body["schedule"])


def test_apply_creates_unsigned_contract(client, seeded):
    t = active_user(client)
    r = apply_loan(client, t)
    assert r.status_code == 201, r.text
    c = r.json()
    assert c["status"] == "UNSIGNED"
    assert c["code"].startswith("HD") and len(c["code"]) == 9
    assert c["amount"] == 12_000_000


def test_amount_below_min_rejected(client, seeded):
    t = active_user(client)
    r = apply_loan(client, t, amount=999_999)
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "INVALID_LOAN_AMOUNT"


def test_term_above_max_rejected(client, seeded):
    t = active_user(client)
    r = apply_loan(client, t, term_months=25)
    assert r.json()["error"]["code"] == "INVALID_TERM"


def test_payment_day_29_rejected(client, seeded):
    t = active_user(client)
    assert apply_loan(client, t, payment_day=29).status_code == 422


def test_pending_kyc_user_forbidden(client, seeded):
    t = signup(client)
    r = apply_loan(client, t)
    assert r.status_code == 403
    assert r.json()["error"]["code"] == "KYC_REQUIRED"


def test_attachment_of_other_user_rejected(client, seeded):
    a = active_user(client, phone="0911111111")
    b = active_user(client, phone="0922222222")
    key = client.post("/api/v1/uploads", files={"file": ("a.png", IMG, "image/png")}, headers=auth(a)).json()["key"]
    r = client.post("/api/v1/loan-applications", json={
        "product_id": product_id(client), "amount": 5_000_000, "term_months": 6, "payment_day": 10,
        "bank_id": bank_id(client), "account_number": "0123456789", "attachment_keys": [key],
    }, headers=auth(b))
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "INVALID_ATTACHMENT"
