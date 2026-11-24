from tests.helpers import auth, login, signup


def test_login_success_returns_tokens(client):
    signup(client)
    r = login(client)
    assert r.status_code == 200
    assert r.json()["access_token"]


def test_login_wrong_password_401(client):
    signup(client)
    r = login(client, password="Wrong1234")
    assert r.status_code == 401
    assert r.json()["error"]["code"] == "INVALID_CREDENTIALS"


def test_login_unknown_phone_same_error(client):
    r = login(client, phone="0999999999")
    assert r.status_code == 401
    assert r.json()["error"]["code"] == "INVALID_CREDENTIALS"


def test_me_requires_token(client):
    assert client.get("/api/v1/me").status_code == 401


def test_refresh_rotates_token(client):
    t = signup(client)
    r = client.post("/api/v1/auth/refresh", json={"refresh_token": t["refresh_token"]})
    assert r.status_code == 200
    new = r.json()
    assert new["refresh_token"] != t["refresh_token"]
    assert client.get("/api/v1/me", headers=auth(new)).status_code == 200


def test_refresh_reuse_revokes_family(client):
    t = signup(client)
    new = client.post("/api/v1/auth/refresh", json={"refresh_token": t["refresh_token"]}).json()
    r = client.post("/api/v1/auth/refresh", json={"refresh_token": t["refresh_token"]})
    assert r.status_code == 401
    assert r.json()["error"]["code"] == "TOKEN_REUSED"
    r = client.post("/api/v1/auth/refresh", json={"refresh_token": new["refresh_token"]})
    assert r.status_code == 401


def test_logout_revokes_refresh(client):
    t = signup(client)
    r = client.post("/api/v1/auth/logout", json={"refresh_token": t["refresh_token"]}, headers=auth(t))
    assert r.status_code == 204
    r = client.post("/api/v1/auth/refresh", json={"refresh_token": t["refresh_token"]})
    assert r.status_code == 401
