from datetime import date, timedelta

from app.models.loan import Installment
from tests.helpers import active_contract, active_user, apply_loan, auth


def test_loans_list_only_active_or_settled(client, seeded):
    t = active_user(client)
    apply_loan(client, t)  # UNSIGNED, should not appear
    cid = active_contract(client, t)
    items = client.get("/api/v1/loans", headers=auth(t)).json()
    assert [i["id"] for i in items] == [cid]
    assert items[0]["next_due"]["amount"] > 0
    assert items[0]["remaining_principal"] == 12_000_000


def test_schedule_and_payment_info(client, seeded):
    t = active_user(client)
    cid = active_contract(client, t)
    sched = client.get(f"/api/v1/loans/{cid}/schedule", headers=auth(t)).json()
    assert len(sched) == 6 and sched[0]["status"] in {"UPCOMING", "DUE_SOON"}
    info = client.get(f"/api/v1/loans/{cid}/payment-info", headers=auth(t)).json()
    assert info["transfer_content"].startswith("HD")
    assert info["amount"] == sched[0]["amount"]


def test_due_soon_notice(client, seeded, db):
    t = active_user(client)
    cid = active_contract(client, t)
    first = db.query(Installment).filter_by(contract_id=cid, seq=1).one()
    first.due_date = date.today() + timedelta(days=2)
    db.commit()
    detail = client.get(f"/api/v1/loans/{cid}", headers=auth(t)).json()
    assert detail["due_soon_notice"]["due_date"] == str(first.due_date)


def test_pay_all_settles_contract(client, seeded, db):
    t = active_user(client)
    cid = active_contract(client, t)
    ids = [i.id for i in db.query(Installment).filter_by(contract_id=cid).all()]
    for i in ids:
        r = client.post(f"/api/v1/dev/installments/{i}/pay")
    assert r.json()["contract_status"] == "SETTLED"
    loan = client.get(f"/api/v1/loans/{cid}", headers=auth(t)).json()
    assert loan["status"] == "SETTLED" and loan["due_soon_notice"] is None


def test_loan_of_other_user_404(client, seeded):
    a = active_user(client, phone="0911111111")
    b = active_user(client, phone="0922222222")
    cid = active_contract(client, a)
    assert client.get(f"/api/v1/loans/{cid}", headers=auth(b)).status_code == 404
