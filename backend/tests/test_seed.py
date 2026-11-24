from app.models.loan import Contract
from app.models.user import User
from app.seed import seed_demo, seed_reference_data
from tests.helpers import PASSWORD, PHONE, auth, login


def test_seed_demo_creates_active_user_with_one_contract_per_status(db, client):
    seed_reference_data(db)
    seed_demo(db)
    seed_demo(db)  # idempotent

    users = db.query(User).filter(User.phone == PHONE).all()
    assert len(users) == 1 and users[0].status == "ACTIVE" and users[0].pin_hash

    statuses = sorted(c.status for c in db.query(Contract).filter(Contract.user_id == users[0].id))
    assert statuses == ["ACTIVE", "CANCELLED", "PENDING_APPROVAL", "SETTLED", "UNSIGNED"]

    r = login(client, password=PASSWORD)
    assert r.status_code == 200, r.text
    me = client.get("/api/v1/me", headers=auth(r.json())).json()
    assert me["has_pin"] is True and me["full_name"]
    loans = client.get("/api/v1/loans", headers=auth(r.json())).json()
    assert {l["status"] for l in loans} >= {"ACTIVE", "SETTLED"}
