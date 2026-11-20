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
