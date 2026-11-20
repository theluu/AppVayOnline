# SNF Smart Credit – App vay tiền online: Design

Nguồn yêu cầu: `docs/reference/chuc_nang_*.png` (danh sách chức năng + MD), file estimate Excel
(`Estimate Reactjs app Only mobile version_v1.0.xlsx`, ~60 MD FE), `Onboarding.docx` (122 màn hình thiết kế),
Figma: `docs/reference/figma-link.txt`.

## Mục tiêu
App mobile (iOS + Android) cho khách hàng SNF: đăng ký + eKYC, đăng nhập, đăng ký khoản vay,
ký hợp đồng điện tử, theo dõi khoản vay/lịch thanh toán, thông báo, quản lý hồ sơ & bảo mật.

## Non-goals (giai đoạn này)
- Không có CMS/Admin web (thay bằng endpoint `/dev/*` mô phỏng SNF phê duyệt, chỉ bật khi `APP_ENV=dev`).
- Không thanh toán online trong app (chỉ hiển thị hướng dẫn chuyển khoản).
- QR: chỉ màn hình "Tính năng đang trong quá trình thử nghiệm" (đúng như design).
- Không tích hợp thật bên thứ ba – tất cả **mock** sau interface, thay thế được về sau.

## Anti-goals
- Lộ password/PIN/OTP dạng plain trong DB hoặc log (ngoại trừ log OTP mock ở dev).
- Trùng số điện thoại giữa các tài khoản; ký hợp đồng không qua OTP.

## Stack (đã chốt)
- Mobile: React Native qua **Expo** (TypeScript, expo-router, React Query, Zustand, i18next vi/en,
  expo-secure-store, expo-local-authentication, expo-image-picker, react-native-signature-canvas).
- Backend: **FastAPI** + SQLAlchemy 2.0 (sync, psycopg 3) + Alembic + Pydantic v2, Python 3.12, `uv`.
- DB: **PostgreSQL 16** (docker compose, cổng 5433).

## Approaches đã cân nhắc
1. **Expo managed + dev build (chọn)** – 1 codebase iOS/Android, camera/biometric/secure-store có sẵn,
   build EAS; trade-off: module native lạ phải dùng dev build.
2. RN CLI bare – toàn quyền native nhưng tốn setup Xcode/Gradle, chậm hơn cho team nhỏ.
3. Mobile web ReactJS (theo Excel) – rẻ nhất nhưng không đáp ứng yêu cầu iOS/Android + biometric.

## Bên thứ ba (mock) – `backend/app/integrations/`
| Interface | Mock behaviour |
|---|---|
| `OtpSender` (Zalo/SMS) | Không gửi; OTP luôn `123456` khi `APP_ENV=dev`, log ra console |
| `EkycProvider` (OCR CCCD + face match) | Trả dữ liệu CCCD giả, face match score 0.95 |
| `SnfCoreClient` (CIF, gói vay, ngân hàng) | Dữ liệu seed trong DB |
| `EContractProvider` | Sinh mã ký `EC-<uuid>`, trả URL file hợp đồng mẫu |
| `PushSender` | Ghi vào bảng notifications, không push thật |

## Quy tắc nghiệp vụ
- SĐT VN: `^0\d{9}$`. Password ≥ 8 ký tự, có chữ và số. PIN = 6 chữ số.
- OTP: 6 chữ số, hết hạn 5 phút, tối đa 5 lần nhập sai.
- Khoản vay: tối thiểu 1.000.000đ; kỳ hạn theo tháng (năm = 12 tháng); ngày trả hàng tháng 1–28 (design hiển
  thị 1–31 nhưng chọn 29–31 bị disable – our call để tránh tháng thiếu ngày).
- Gói vay (seed): Sinh viên, Người đi làm, Tài xế công nghệ, Hộ kinh doanh, Doanh nghiệp; mỗi gói có
  `min_amount`, `max_amount`, `max_term_months`, `monthly_rate`.
- Lịch trả: niên kim (trả góp đều) theo `monthly_rate`, làm tròn đến đồng, kỳ cuối bù chênh lệch.
- Trạng thái hợp đồng: `UNSIGNED` (Chưa ký) → `PENDING_APPROVAL` (Chờ phê duyệt) → `ACTIVE` (Đang vay)
  → `SETTLED` (Đã tất toán); `CANCELLED` (Đã hủy) từ UNSIGNED/PENDING_APPROVAL.
- Ký hợp đồng: xác thực khuôn mặt (mock) + chữ ký vẽ (PNG base64) + OTP.
- Nhắc hạn: job tạo notification cho kỳ đến hạn trong 3 ngày tới (không trùng lặp).
- Đăng nhập lần 2: lưu SĐT + refresh token trong secure store; cho phép vân tay/Face ID mở khoá refresh token.
- Smart OTP: TOTP (pyotp) secret theo thiết bị, kích hoạt bằng PIN; dùng thay OTP SMS khi ký nếu đã bật.

## Để builder tự quyết
Chi tiết UI pixel (theo Figma), cấu trúc component nội bộ, nội dung FAQ/Liên hệ (fake).
