from tests.helpers import auth, kyc_files, signup


def test_kyc_upload_extracts_mock_data(client):
    t = signup(client)
    r = client.post("/api/v1/kyc", files=kyc_files(), headers=auth(t))
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "EXTRACTED"
    ex = body["extracted"]
    assert set(ex) >= {"full_name", "dob", "gender", "id_number", "issue_date", "issue_place", "hometown", "address"}
    assert len(ex["id_number"]) == 12


def test_kyc_confirm_updates_profile_and_activates(client):
    t = signup(client)
    k = client.post("/api/v1/kyc", files=kyc_files(), headers=auth(t)).json()
    edited = {**k["extracted"], "full_name": "Trần Thị B"}
    r = client.post(f"/api/v1/kyc/{k['id']}/confirm", json=edited, headers=auth(t))
    assert r.status_code == 200
    me = client.get("/api/v1/me", headers=auth(t)).json()
    assert me["status"] == "ACTIVE"
    assert me["full_name"] == "Trần Thị B"
    assert me["id_number"] == k["extracted"]["id_number"]


def test_kyc_confirm_of_other_user_404(client):
    a = signup(client, phone="0911111111")
    b = signup(client, phone="0922222222")
    k = client.post("/api/v1/kyc", files=kyc_files(), headers=auth(a)).json()
    r = client.post(f"/api/v1/kyc/{k['id']}/confirm", json=k["extracted"], headers=auth(b))
    assert r.status_code == 404


def test_kyc_empty_selfie_face_mismatch(client):
    t = signup(client)
    r = client.post("/api/v1/kyc", files=kyc_files(selfie=b""), headers=auth(t))
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "FACE_MISMATCH"


def test_active_user_cannot_redo_kyc(client):
    from tests.helpers import active_user

    t = active_user(client)
    r = client.post("/api/v1/kyc", files=kyc_files(), headers=auth(t))
    assert r.status_code == 409 and r.json()["error"]["code"] == "INVALID_STATE"


def test_second_pending_submission_cannot_be_confirmed_after_activation(client):
    t = signup(client)
    first = client.post("/api/v1/kyc", files=kyc_files(), headers=auth(t)).json()
    second = client.post("/api/v1/kyc", files=kyc_files(), headers=auth(t)).json()
    assert client.post(f"/api/v1/kyc/{first['id']}/confirm", json=first["extracted"], headers=auth(t)).status_code == 200
    r = client.post(f"/api/v1/kyc/{second['id']}/confirm", json={**second["extracted"], "full_name": "Kẻ Khác"}, headers=auth(t))
    assert r.status_code == 409 and r.json()["error"]["code"] == "INVALID_STATE"
