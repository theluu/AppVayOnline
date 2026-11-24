from datetime import date
from decimal import Decimal

from app.services.schedule import build_schedule


def test_annuity_schedule_six_months():
    rows = build_schedule(12_000_000, 6, Decimal("0.015"), date(2026, 11, 20), 20)
    assert len(rows) == 6
    assert sum(r.principal for r in rows) == 12_000_000
    assert rows[0].due_date == date(2026, 12, 20)
    assert rows[5].due_date == date(2027, 5, 20)
    first = rows[0].amount
    assert all(r.amount == first for r in rows[:-1])
    assert abs(rows[-1].amount - first) <= 6
    assert rows[0].interest == 180_000  # 12tr * 1.5%


def test_zero_rate_splits_evenly():
    rows = build_schedule(10_000_000, 3, Decimal("0"), date(2026, 1, 31), 5)
    assert [r.principal for r in rows] == [3_333_333, 3_333_333, 3_333_334]
    assert all(r.interest == 0 for r in rows)
    assert rows[0].due_date == date(2026, 2, 5)
