import pyotp

from app.models.loan import Installment
from tests.helpers import B64_IMG, active_contract, active_user, apply_loan, auth, sign_contract


def test_full_sign_flow_moves_to_pending_approval(client, seeded):
    t = active_user(client)
    cid = apply_loan(client, t).json()["id"]
    r = sign_contract(client, t, cid)
    assert r.status_code == 200, r.text
    assert r.json()["status"] == "PENDING_APPROVAL"
    assert r.json()["econtract_ref"].startswith("EC-")


def test_list_with_counts_and_filter(client, seeded):
    t = active_user(client)
    a = apply_loan(client, t).json()["id"]
    apply_loan(client, t)
    sign_contract(client, t, a)
    body = client.get("/api/v1/contracts", headers=auth(t)).json()
    assert body["counts"]["ALL"] == 2
    assert body["counts"]["UNSIGNED"] == 1
    assert body["counts"]["PENDING_APPROVAL"] == 1
    only = client.get("/api/v1/contracts?status=UNSIGNED", headers=auth(t)).json()
    assert [c["status"] for c in only["items"]] == ["UNSIGNED"]


def test_sign_twice_is_invalid_state(client, seeded):
    t = active_user(client)
    cid = apply_loan(client, t).json()["id"]
    sign_contract(client, t, cid)
    r = client.post(f"/api/v1/contracts/{cid}/sign/start",
                    json={"signature_png_b64": B64_IMG, "face_png_b64": B64_IMG}, headers=auth(t))
    assert r.status_code == 409
    assert r.json()["error"]["code"] == "INVALID_STATE"


def test_other_users_contract_404(client, seeded):
    a = active_user(client, phone="0911111111")
    b = active_user(client, phone="0922222222")
    cid = apply_loan(client, a).json()["id"]
    assert client.get(f"/api/v1/contracts/{cid}", headers=auth(b)).status_code == 404
    r = client.post(f"/api/v1/contracts/{cid}/sign/start",
                    json={"signature_png_b64": B64_IMG, "face_png_b64": B64_IMG}, headers=auth(b))
    assert r.status_code == 404


def test_wrong_otp_keeps_unsigned(client, seeded):
    t = active_user(client)
    cid = apply_loan(client, t).json()["id"]
    r = sign_contract(client, t, cid, otp="000000")
    assert r.json()["error"]["code"] == "OTP_INVALID"
    assert client.get(f"/api/v1/contracts/{cid}", headers=auth(t)).json()["status"] == "UNSIGNED"


def test_confirm_without_start_is_invalid_state(client, seeded):
    t = active_user(client)
    cid = apply_loan(client, t).json()["id"]
    r = client.post(f"/api/v1/contracts/{cid}/sign/confirm", json={"otp": "123456"}, headers=auth(t))
    assert r.status_code == 409


def test_smart_otp_signing(client, seeded):
    t = active_user(client)
    client.post("/api/v1/me/pin", json={"pin": "123456"}, headers=auth(t))
    secret = client.post("/api/v1/me/smart-otp/activate", json={"device_id": "d1", "pin": "123456"}, headers=auth(t)).json()["secret"]
    cid = apply_loan(client, t).json()["id"]
    r = client.post(f"/api/v1/contracts/{cid}/sign/start",
                    json={"signature_png_b64": B64_IMG, "face_png_b64": B64_IMG, "device_id": "d1"}, headers=auth(t))
    assert r.json()["method"] == "SMART_OTP"
    r = client.post(f"/api/v1/contracts/{cid}/sign/confirm", json={"otp": pyotp.TOTP(secret).now()}, headers=auth(t))
    assert r.status_code == 200
    assert r.json()["status"] == "PENDING_APPROVAL"


def test_approve_creates_installments(client, seeded, db):
    t = active_user(client)
    cid = active_contract(client, t)
    detail = client.get(f"/api/v1/contracts/{cid}", headers=auth(t)).json()
    assert detail["status"] == "ACTIVE"
    assert db.query(Installment).filter_by(contract_id=cid).count() == 6


def test_cancel_unsigned_ok_active_rejected(client, seeded):
    t = active_user(client)
    cid = apply_loan(client, t).json()["id"]
    assert client.post(f"/api/v1/contracts/{cid}/cancel", headers=auth(t)).json()["status"] == "CANCELLED"
    act = active_contract(client, t)
    r = client.post(f"/api/v1/contracts/{act}/cancel", headers=auth(t))
    assert r.status_code == 409


def test_contract_document_html(client, seeded):
    t = active_user(client)
    c = apply_loan(client, t).json()
    r = client.get(f"/api/v1/contracts/{c['id']}/document", headers=auth(t))
    assert r.status_code == 200
    assert r.headers["content-type"].startswith("text/html")
    assert c["code"] in r.text and "12.000.000" in r.text


def test_signing_from_device_without_smart_otp_falls_back_to_sms(client, seeded):
    t = active_user(client)
    client.post("/api/v1/me/pin", json={"pin": "123456"}, headers=auth(t))
    client.post("/api/v1/me/smart-otp/activate", json={"device_id": "d1", "pin": "123456"}, headers=auth(t))
    cid = apply_loan(client, t).json()["id"]
    for device in ("d2", None):
        body = {"signature_png_b64": B64_IMG, "face_png_b64": B64_IMG}
        if device:
            body["device_id"] = device
        r = client.post(f"/api/v1/contracts/{cid}/sign/start", json=body, headers=auth(t))
        assert r.json()["method"] == "SMS" and r.json()["challenge_id"]
    r = client.post(f"/api/v1/contracts/{cid}/sign/confirm",
                    json={"challenge_id": r.json()["challenge_id"], "otp": "123456"}, headers=auth(t))
    assert r.json()["status"] == "PENDING_APPROVAL"
