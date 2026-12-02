# SNF Smart Credit – App vay online

Monorepo gồm:

- `backend/` – FastAPI + SQLAlchemy + PostgreSQL (Alembic migrations). eKYC, SMS/Zalo OTP và eContract đang là **mock**.
- `mobile/` – Expo (SDK 58, expo-router, TypeScript). Chỉ bản mobile (iOS/Android).
- `docs/superpowers/` – spec thiết kế và implementation plan.

## Yêu cầu

- Git
- Docker Desktop (chạy PostgreSQL 16 qua docker compose)
- Python 3.12 + [uv](https://docs.astral.sh/uv/) (`curl -LsSf https://astral.sh/uv/install.sh | sh`)
- Node 20+ và npm
- Xcode (iOS Simulator) hoặc Android Studio (emulator), hoặc app Expo Go trên điện thoại

## Cài đặt nhanh

```bash
git clone https://github.com/theluu/AppVayOnline.git
cd AppVayOnline
docker compose up -d db                       # 1. DB (tự nạp dữ liệu mẫu lần đầu)
cd backend && cp .env.example .env && uv sync # 2. Backend
uv run alembic upgrade head
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# terminal khác:
cd mobile && npm install && npx expo start    # 3. Mobile
```

Chi tiết từng bước ở dưới.

## 1. Database

```bash
docker compose up -d db        # postgres tại localhost:5433, user/pass: snf/snf (db snf + snf_test)
```

Lần đầu tạo volume, Postgres tự chạy các file trong `docker/initdb/`:

- `01-test-db.sql` – tạo database `snf_test` cho pytest.
- `02-snf-data.sql` – **bản dump DB** (schema + dữ liệu): 5 gói vay, 10 ngân hàng, user demo và các hợp đồng/lịch trả nợ/thông báo mẫu. Đã ở migration head nên `alembic upgrade head` không làm gì thêm.

Các script quản lý dữ liệu (chạy ở thư mục gốc, cần container `db` đang chạy):

```bash
./scripts/db-export.sh   # export DB hiện tại -> docker/initdb/02-snf-data.sql (chỉ giữ user demo, bỏ token/OTP)
./scripts/db-import.sh   # nạp lại dump vào DB snf (GHI ĐÈ dữ liệu hiện có)
docker compose down -v && docker compose up -d db   # xoá sạch volume và khởi tạo lại từ dump
```

Không muốn dùng dump? Xoá/đổi tên `02-snf-data.sql` trước khi `docker compose up` lần đầu, rồi chạy migration + seed như bước 2.

## 2. Backend

```bash
cd backend
cp .env.example .env               # APP_ENV=dev: bật OTP 123456 và /dev endpoints
uv sync
uv run alembic upgrade head
uv run python -m app.seed --demo   # (tuỳ chọn) chỉ cần khi DB trống; idempotent
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API: `http://localhost:8000/api/v1`, tài liệu OpenAPI: `http://localhost:8000/docs`.

### Tài khoản demo

| | |
|---|---|
| Số điện thoại | `0912345678` |
| Mật khẩu | `Snf12345` |
| Mã PIN | `123456` |
| OTP (môi trường dev) | `123456` |

User demo đã eKYC (ACTIVE) và có sẵn 1 hợp đồng ở mỗi trạng thái: Chưa ký, Chờ phê duyệt, Đang vay, Đã tất toán, Đã huỷ.

### Công cụ dev

- Phê duyệt & giải ngân hợp đồng (giả lập SNF): `POST /api/v1/dev/contracts/{id}/approve`
- Gửi thông báo nhắc hạn thanh toán: `uv run python -m app.jobs due-reminders`

### Test

```bash
uv run pytest
```

## 3. Mobile

```bash
cd mobile
npm install
npx expo start           # nhấn i (iOS) / a (Android)
```

Mặc định app gọi `http://localhost:8000/api/v1`. Với Android emulator hoặc máy thật, đặt URL backend:

```bash
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api/v1 npx expo start      # Android emulator
EXPO_PUBLIC_API_URL=http://<IP-máy-tính>:8000/api/v1 npx expo start # máy thật
```

Camera, sinh trắc học (Face ID/vân tay) và chữ ký cần development build hoặc máy thật để hoạt động đầy đủ; trên simulator, chụp ảnh sẽ mở thư viện ảnh thay thế.

### Test & kiểm tra

```bash
npx jest
npx tsc --noEmit
npx eslint src
```

## Triển khai (production)

1. DB: dùng PostgreSQL 16 riêng; khởi tạo bằng `uv run alembic upgrade head` + `uv run python -m app.seed` (không `--demo`), hoặc nạp `docker/initdb/02-snf-data.sql` nếu muốn có dữ liệu mẫu: `psql "<DATABASE_URL>" -f docker/initdb/02-snf-data.sql`.
2. Backend `.env`: `APP_ENV=prod`, `DATABASE_URL=postgresql+psycopg://<user>:<pass>@<host>:<port>/<db>`, `JWT_SECRET=<chuỗi ngẫu nhiên dài>` (vd. `openssl rand -hex 32`).
3. Chạy: `uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4` sau reverse proxy HTTPS (nginx/Caddy). File upload (ảnh eKYC, chữ ký) lưu ở `backend/storage/` – cần mount ổ bền vững và backup.
4. Mobile: đặt `EXPO_PUBLIC_API_URL=https://<domain>/api/v1` khi build (`npx eas build`).

## Ghi chú


- `APP_ENV` mặc định là `prod`: khi đó `/dev/*` bị tắt, OTP là mã ngẫu nhiên gửi thật, và bắt buộc đặt `JWT_SECRET` (server từ chối khởi động nếu dùng secret mặc định).
- Nhập sai PIN 5 lần sẽ khoá PIN (dùng "Quên mã PIN" để mở lại); sai Smart OTP 5 lần sẽ tự huỷ Smart OTP và quay về SMS OTP.

- Hình minh hoạ đang dùng icon placeholder, cần thay bằng asset export từ Figma.
- Nội dung hợp đồng mẫu, thông tin liên hệ và tài khoản nhận thanh toán là dữ liệu giả, cần SNF cung cấp bản chính thức.
