from dataclasses import dataclass
from datetime import date
from decimal import ROUND_HALF_UP, Decimal


@dataclass
class InstallmentDraft:
    seq: int
    due_date: date
    principal: int
    interest: int
    amount: int


def _add_months(d: date, months: int, day: int) -> date:
    m = d.month - 1 + months
    return date(d.year + m // 12, m % 12 + 1, day)


def _round(x: Decimal) -> int:
    return int(x.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def monthly_payment(amount: int, term_months: int, monthly_rate: Decimal) -> int:
    if monthly_rate == 0:
        return _round(Decimal(amount) / term_months)
    r = Decimal(monthly_rate)
    return _round(Decimal(amount) * r / (1 - (1 + r) ** -term_months))


def build_schedule(
    amount: int, term_months: int, monthly_rate: Decimal, start: date, payment_day: int
) -> list[InstallmentDraft]:
    """Lịch trả góp đều (niên kim). Kỳ cuối bù sai số làm tròn."""
    r = Decimal(monthly_rate)
    rows: list[InstallmentDraft] = []
    balance = amount
    if r == 0:
        base = amount // term_months
        pay = None
    else:
        pay = monthly_payment(amount, term_months, r)
    for seq in range(1, term_months + 1):
        interest = _round(Decimal(balance) * r)
        if seq == term_months:
            principal = balance
        elif pay is None:
            principal = base
        else:
            principal = pay - interest
        balance -= principal
        rows.append(
            InstallmentDraft(
                seq=seq,
                due_date=_add_months(start, seq, payment_day),
                principal=principal,
                interest=interest,
                amount=principal + interest,
            )
        )
    return rows
