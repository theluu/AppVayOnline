from datetime import date, timedelta

from app.jobs import send_due_reminders
from app.models.loan import Installment
from tests.helpers import active_contract, active_user, apply_loan, auth, sign_contract


def _make_due(db, cid, days):
    inst = db.query(Installment).filter_by(contract_id=cid, seq=1).one()
    inst.due_date = date.today() + timedelta(days=days)
    db.commit()
    return inst


def test_reminders_are_deduplicated(client, seeded, db):
    t = active_user(client)
    cid = active_contract(client, t)
    _make_due(db, cid, 3)
    assert send_due_reminders(db, date.today()) == 1
    assert send_due_reminders(db, date.today()) == 0
    items = client.get("/api/v1/notifications", headers=auth(t)).json()["items"]
    assert any(n["type"] == "DUE_SOON" for n in items)


def test_reminder_skips_paid_and_far_installments(client, seeded, db):
    t = active_user(client)
    cid = active_contract(client, t)
    inst = _make_due(db, cid, 1)
    client.post(f"/api/v1/dev/installments/{inst.id}/pay")
    assert send_due_reminders(db, date.today()) == 0  # seq 2 is ~1 month away


def test_status_changes_create_notifications_and_unread_count(client, seeded):
    t = active_user(client)
    cid = apply_loan(client, t).json()["id"]
    sign_contract(client, t, cid)
    client.post(f"/api/v1/dev/contracts/{cid}/approve")
    assert client.get("/api/v1/notifications/unread-count", headers=auth(t)).json()["count"] == 2
    first = client.get("/api/v1/notifications", headers=auth(t)).json()["items"][0]
    assert first["type"] == "CONTRACT_STATUS"
    client.post(f"/api/v1/notifications/{first['id']}/read", headers=auth(t))
    assert client.get("/api/v1/notifications/unread-count", headers=auth(t)).json()["count"] == 1
    client.post("/api/v1/notifications/read-all", headers=auth(t))
    assert client.get("/api/v1/notifications/unread-count", headers=auth(t)).json()["count"] == 0
