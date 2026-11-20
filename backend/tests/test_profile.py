from tests.helpers import active_user, auth


def test_patch_me_language(client):
    t = active_user(client)
    r = client.patch("/api/v1/me", json={"language": "en"}, headers=auth(t))
    assert r.status_code == 200
    assert r.json()["language"] == "en"


def test_patch_me_invalid_language(client):
    t = active_user(client)
    r = client.patch("/api/v1/me", json={"language": "fr"}, headers=auth(t))
    assert r.status_code == 422


def test_contact_info(client):
    r = client.get("/api/v1/meta/contact")
    assert r.status_code == 200
    assert {"hotline", "email", "address"} <= set(r.json())
