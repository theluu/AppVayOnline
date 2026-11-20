from html import escape

from app.models.loan import Contract
from app.models.user import User


def _vnd(n: int) -> str:
    return f"{n:,}".replace(",", ".") + " đ"


def render(c: Contract, u: User) -> str:
    rate = float(c.monthly_rate) * 100
    rows = [
        ("Mã hợp đồng", c.code),
        ("Bên vay", u.full_name or u.phone),
        ("Số CMND/CCCD", u.id_number or "—"),
        ("Địa chỉ", u.address or "—"),
        ("Gói vay", c.product.name),
        ("Số tiền vay", _vnd(c.amount)),
        ("Thời hạn vay", f"{c.term_months} tháng"),
        ("Lãi suất", f"{rate:.2f}%/tháng"),
        ("Ngày thanh toán hàng tháng", f"Ngày {c.payment_day}"),
        ("Tài khoản nhận giải ngân", f"{c.account_number} – {c.bank.short_name}"),
    ]
    table = "".join(f"<tr><th>{escape(k)}</th><td>{escape(str(v))}</td></tr>" for k, v in rows)
    return f"""<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{{font-family:-apple-system,Roboto,sans-serif;padding:16px;color:#1f2937;line-height:1.5}}
h1{{font-size:18px;text-align:center}}table{{width:100%;border-collapse:collapse;font-size:14px}}
th,td{{text-align:left;padding:6px;border-bottom:1px solid #e5e7eb;vertical-align:top}}th{{width:45%;color:#6b7280;font-weight:500}}
.note{{font-size:12px;color:#6b7280;margin-top:16px}}</style></head><body>
<h1>HỢP ĐỒNG TÍN DỤNG<br>SNF SMART CREDIT</h1>
<p>Hợp đồng được lập giữa Công ty Tài chính SNF (Bên cho vay) và khách hàng có thông tin dưới đây (Bên vay).</p>
<table>{table}</table>
<h3>Điều 1. Nghĩa vụ thanh toán</h3>
<p>Bên vay thanh toán gốc và lãi theo phương thức trả góp đều hàng tháng vào ngày thanh toán đã chọn.</p>
<h3>Điều 2. Phạt chậm trả</h3>
<p>Khoản thanh toán chậm chịu lãi phạt 150% lãi suất trong hạn tính trên số tiền chậm trả.</p>
<p class="note">Bản hợp đồng mẫu – nội dung pháp lý chính thức do SNF cung cấp.</p>
</body></html>"""
