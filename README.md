# SNF Smart Credit – App vay online

Monorepo gồm:

- `backend/` – FastAPI + SQLAlchemy + PostgreSQL (Alembic migrations). eKYC, SMS/Zalo OTP và eContract đang là **mock**.
- `mobile/` – Expo (SDK 58, expo-router, TypeScript). Chỉ bản mobile (iOS/Android).
- `docs/superpowers/` – spec thiết kế và implementation plan.

## Yêu cầu

- Docker (PostgreSQL 16)
- Python 3.12 + [uv](https://docs.astral.sh/uv/)
- Node 20+ và Xcode (iOS Simulator) hoặc Android Studio (emulator)

## 1. Database

```bash
docker compose up -d db        # postgres tại localhost:5433 (db snf + snf_test)
```

## 2. Backend

```bash
cd backend
cp .env.example .env               # APP_ENV=dev: bật OTP 123456 và /dev endpoints
uv sync
uv run alembic upgrade head
uv run python -m app.seed --demo   # gói vay, ngân hàng + user demo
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

## Ghi chú

- `APP_ENV` mặc định là `prod`: khi đó `/dev/*` bị tắt, OTP là mã ngẫu nhiên gửi thật, và bắt buộc đặt `JWT_SECRET` (server từ chối khởi động nếu dùng secret mặc định).
- Nhập sai PIN 5 lần sẽ khoá PIN (dùng "Quên mã PIN" để mở lại); sai Smart OTP 5 lần sẽ tự huỷ Smart OTP và quay về SMS OTP.

- Hình minh hoạ đang dùng icon placeholder, cần thay bằng asset export từ Figma.
- Nội dung hợp đồng mẫu, thông tin liên hệ và tài khoản nhận thanh toán là dữ liệu giả, cần SNF cung cấp bản chính thức.
