# SNF Loan App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** App vay tiền online SNF (iOS + Android) với backend API, toàn bộ bên thứ ba được mock.

**Architecture:** Monorepo `backend/` (FastAPI, layered: `api/` routers → `services/` nghiệp vụ → `models/` SQLAlchemy;
bên thứ ba sau interface trong `integrations/`) và `mobile/` (Expo Router, mỗi feature 1 thư mục `src/features/<x>`
chứa api hooks + components; màn hình trong `app/`). Postgres qua docker compose.

**Tech Stack:** Python 3.12, uv, FastAPI, SQLAlchemy 2, Alembic, psycopg 3, PyJWT, bcrypt, pyotp, pytest, httpx;
Expo SDK (latest), TypeScript, expo-router, @tanstack/react-query, zustand, axios, i18next, jest-expo.

**Spec:** `docs/superpowers/specs/2026-11-20-snf-loan-app-design.md`

## Global Constraints
- Python 3.12 (`uv python pin 3.12`); Node 20.
- Postgres 16 tại `localhost:5433`, DB `snf` (dev) và `snf_test` (test). User/pass `snf/snf`.
- API prefix `/api/v1`; lỗi trả `{"error": {"code": "<UPPER_SNAKE>", "message": "<vi text>"}}`.
- Tiền tệ: số nguyên VND (`BigInteger`), không dùng float cho tiền.
- SĐT `^0\d{9}$`; password ≥8 có chữ và số; PIN 6 số; OTP 6 số, TTL 300s, tối đa 5 lần sai.
- OTP dev cố định `123456` khi `APP_ENV=dev|test`.
- Màu chủ đạo `#F44336` (đỏ SNF), font hệ thống; ngôn ngữ mặc định `vi`, hỗ trợ `en`.
- Mật khẩu/PIN hash bằng bcrypt; JWT HS256 access 15 phút, refresh 30 ngày (lưu hash refresh trong DB, rotate).

## Review Focus
1. Đăng ký trùng SĐT đã tồn tại → 409 `PHONE_EXISTS`, không gửi OTP. (Task 2)
2. OTP sai quá 5 lần hoặc hết hạn → 400 `OTP_LOCKED` / `OTP_EXPIRED`, không xác thực được dù sau đó nhập đúng. (Task 2)
3. Số tiền vay ngoài [min_amount, max_amount] hoặc kỳ hạn > max_term → 422 `INVALID_LOAN_AMOUNT`/`INVALID_TERM`. (Task 5)
4. Ký hợp đồng không ở trạng thái UNSIGNED, hoặc hợp đồng của người khác → 409 `INVALID_STATE` / 404. (Task 6)
5. Refresh token đã dùng (rotate) bị dùng lại → 401 và thu hồi toàn bộ phiên. (Task 3)

---

## Phase A – Backend

### Task 1: Backend skeleton + infra

**Files:**
- Create: `docker-compose.yml` (postgres:16, port 5433, init script tạo `snf_test`), `docker/initdb/01-test-db.sql`
- Create: `backend/pyproject.toml`, `backend/app/{main.py,config.py,db.py,errors.py}`, `backend/app/models/base.py`
- Create: `backend/alembic.ini`, `backend/alembic/env.py`
- Test: `backend/tests/conftest.py`, `backend/tests/test_health.py`

**Interfaces:**
- Produces: `Settings` (`app_env`, `database_url`, `jwt_secret`, `storage_dir`), `get_settings()`;
  `get_db() -> Iterator[Session]`; `Base` (DeclarativeBase, có `id: UUID pk`, `created_at`, `updated_at` qua mixin `TimestampMixin`);
  `AppError(code: str, message: str, status: int)` + handler; fixtures `db`, `client` (TestClient, schema tạo bằng `Base.metadata.create_all`, truncate sau mỗi test).

- [ ] Step 1: `test_health_returns_ok`: `GET /api/v1/health` → 200 `{"status":"ok"}`; `test_app_error_shape`: route test raise `AppError("X","m",418)` → 418 body `{"error":{"code":"X","message":"m"}}`.
- [ ] Step 2: `docker compose up -d db`; `uv run pytest` → FAIL.
- [ ] Step 3: Implement.
- [ ] Step 4: `uv run pytest` → PASS.
- [ ] Step 5: Commit `feat(backend): skeleton, db, error handling`.

### Task 2: Users, OTP & Signup

**Files:**
- Create: `backend/app/models/user.py` (`User`: phone unique, email, password_hash nullable, pin_hash nullable, status `PENDING_KYC|ACTIVE|LOCKED`, full_name, dob, gender, id_number, id_issue_date, id_issue_place, hometown, address, language default `vi`, customer_code `KH` + 9 số),
  `backend/app/models/otp.py` (`OtpChallenge`: phone, purpose `SIGNUP|RESET_PASSWORD|RESET_PIN|SIGN_CONTRACT`, code_hash, expires_at, attempts, verified_at)
- Create: `backend/app/integrations/otp_sender.py` (`OtpSender` Protocol `send(phone, code, purpose)`; `MockZaloOtpSender`)
- Create: `backend/app/services/otp.py`, `backend/app/services/security.py`, `backend/app/api/auth.py`, `backend/app/schemas/auth.py`
- Test: `backend/tests/test_signup.py`, `backend/tests/test_otp.py`

**Interfaces:**
- Produces: `hash_secret(s)->str`, `verify_secret(s,h)->bool`; `create_otp(db, phone, purpose)->OtpChallenge` (id trả ra client là `challenge_id`); `verify_otp(db, challenge_id, code)->OtpChallenge` (raise `OTP_INVALID|OTP_EXPIRED|OTP_LOCKED`); `issue_tokens(db,user)->TokenPair`.
- Endpoints: `POST /auth/signup/start {phone,email}` → `{challenge_id}`; `POST /auth/otp/verify {challenge_id,code}` → `{verified_token}` (JWT ngắn 10 phút, claim purpose+phone); `POST /auth/signup/complete {verified_token,password}` → `TokenPair{access_token,refresh_token}` + user status `PENDING_KYC`.

- [ ] Step 1: Tests: signup happy path; `PHONE_EXISTS` 409 khi phone đã ACTIVE/PENDING_KYC; phone sai format 422; OTP sai 5 lần → lần 6 nhập đúng vẫn `OTP_LOCKED`; OTP hết hạn (freeze time bằng truyền `now`) → `OTP_EXPIRED`; password `abcdefgh` → 422 `WEAK_PASSWORD`.
- [ ] Step 2: Run → FAIL. Step 3: Implement + Alembic revision. Step 4: Run → PASS. Step 5: Commit `feat(backend): signup with otp`.

### Task 3: Login, tokens, password, PIN, biometric, Smart OTP

**Files:**
- Create: `backend/app/models/session.py` (`RefreshToken`: user_id, token_hash, family_id, revoked_at, device_id), `backend/app/models/device.py` (`Device`: user_id, device_id, platform, push_token, biometric_enabled, smart_otp_secret encrypted-at-rest không bắt buộc giai đoạn này)
- Create: `backend/app/api/deps.py` (`current_user`), `backend/app/services/auth.py`, `backend/app/services/smart_otp.py`
- Modify: `backend/app/api/auth.py`; Create `backend/app/api/security.py`
- Test: `backend/tests/test_login.py`, `backend/tests/test_password_pin.py`, `backend/tests/test_smart_otp.py`

**Interfaces:**
- Endpoints: `POST /auth/login {phone,password,device_id}`; `POST /auth/refresh {refresh_token}`; `POST /auth/logout`;
  `POST /auth/password/forgot {phone}`→challenge; `POST /auth/password/reset {verified_token,new_password}`;
  `POST /me/password {old_password,new_password}`; `POST /me/pin {pin}` (tạo lần đầu); `PUT /me/pin {old_pin,new_pin}`;
  `POST /me/pin/forgot`→challenge, `POST /me/pin/reset {verified_token,new_pin}`;
  `PUT /me/devices/{device_id} {platform,push_token?,biometric_enabled?}`;
  `POST /me/smart-otp/activate {device_id,pin}` → `{secret, period:30, digits:6}`; `POST /me/smart-otp/deactivate {pin}`.
- Produces: `verify_pin(user, pin)` raise `PIN_INVALID`; `verify_smart_otp(db,user,device_id,code)->bool`.

- [ ] Step 1: Tests: login đúng/sai (`INVALID_CREDENTIALS` 401, không tiết lộ phone tồn tại); refresh rotate; reuse refresh cũ → 401 `TOKEN_REUSED` và refresh mới cũng bị thu hồi; forgot+reset password rồi login bằng password mới; đổi PIN sai old → `PIN_INVALID`; PIN `12a456` → 422; smart OTP activate rồi `pyotp.TOTP(secret).now()` verify True.
- [ ] Step 2–5: FAIL → implement → PASS → commit `feat(backend): auth sessions, password, pin, smart otp`.

### Task 4: eKYC (mock) + Profile

**Files:**
- Create: `backend/app/integrations/ekyc.py` (`EkycProvider.extract_id(front: bytes, back: bytes)->IdCardData`, `face_match(selfie: bytes, id_front: bytes)->float`; `MockEkycProvider`), `backend/app/integrations/storage.py` (`FileStorage.save(prefix, data, ext)->str key`, local disk)
- Create: `backend/app/models/kyc.py` (`KycSubmission`: user_id, front_key, back_key, selfie_key, extracted JSON, face_score, status `PROCESSING|EXTRACTED|CONFIRMED|REJECTED`)
- Create: `backend/app/api/kyc.py`, `backend/app/api/me.py`, `backend/app/services/kyc.py`
- Test: `backend/tests/test_kyc.py`, `backend/tests/test_profile.py`

**Interfaces:**
- Endpoints: `POST /kyc` multipart `front,back,selfie` → `{id,status:"EXTRACTED",extracted:{full_name,dob,gender,id_number,issue_date,issue_place,hometown,address}}`;
  `POST /kyc/{id}/confirm {…fields edited}` → user `ACTIVE` + profile filled; `GET /me` → profile; `PATCH /me {email?,address?,language?}`; `GET /meta/contact` (hotline, email, địa chỉ SNF fake).
- Face score < 0.8 → `REJECTED` + 422 `FACE_MISMATCH` (mock: file selfie rỗng → 0.0).

- [ ] Step 1: Tests: upload → EXTRACTED với dữ liệu mock; confirm cập nhật profile + status ACTIVE; confirm KYC của người khác → 404; selfie rỗng → FACE_MISMATCH; `PATCH /me language=en` lưu được, `language=fr` → 422.
- [ ] Step 2–5: FAIL → implement → PASS → commit `feat(backend): mock ekyc and profile`.

### Task 5: Loan products, banks, loan application

**Files:**
- Create: `backend/app/models/loan.py` (`LoanProduct`, `Bank`, `Contract` (code `HD`+7 số, user_id, product_id, amount, term_months, payment_day, monthly_rate, staff_code?, bank_id, account_number, attachment_keys JSON, status, signed_at, approved_at, econtract_ref), `Installment` (contract_id, seq, due_date, principal, interest, amount, paid_at?)
- Create: `backend/app/services/schedule.py`, `backend/app/services/loans.py`, `backend/app/api/loans.py`, `backend/app/seed.py`
- Test: `backend/tests/test_schedule.py`, `backend/tests/test_loan_application.py`

**Interfaces:**
- Produces: `build_schedule(amount:int, term_months:int, monthly_rate:Decimal, start:date, payment_day:int) -> list[InstallmentDraft]` (niên kim, làm tròn đồng, kỳ cuối bù sai số; due_date kỳ 1 = payment_day của tháng kế tiếp sau `start`).
- Endpoints: `GET /loan-products`; `GET /banks`; `POST /loan-quote {product_id,amount,term_months,payment_day}` → `{monthly_payment,total_payment,schedule[]}`; `POST /loan-applications` (body như quote + `bank_id,account_number,attachment_keys[],staff_code?`) → Contract `UNSIGNED`; `POST /uploads` multipart `file` → `{key}`.
- Yêu cầu user ACTIVE (đã KYC) mới được nộp hồ sơ → 403 `KYC_REQUIRED`.

- [ ] Step 1: Tests: `build_schedule(12_000_000, 6, Decimal("0.015"), date(2026,11,20), 20)` → 6 kỳ, tổng principal = 12_000_000, kỳ 1 due 2026-12-20, các kỳ amount bằng nhau trừ kỳ cuối lệch ≤ 6đ; rate 0 → chia đều; amount 999_999 → `INVALID_LOAN_AMOUNT`; term > max → `INVALID_TERM`; payment_day 29 → 422; user PENDING_KYC → 403.
- [ ] Step 2–5: FAIL → implement (+ seed 5 gói vay, 10 ngân hàng VN) → PASS → commit `feat(backend): loan products and applications`.

### Task 6: Contracts & e-signing (mock eContract)

**Files:**
- Create: `backend/app/integrations/econtract.py` (`EContractProvider.sign(contract_code, signature_png: bytes, face_png: bytes)->str ref`; mock)
- Create: `backend/app/services/contracts.py`, `backend/app/api/contracts.py`, `backend/app/api/dev.py`
- Test: `backend/tests/test_contracts.py`

**Interfaces:**
- Endpoints: `GET /contracts?status=` → list + `counts` theo status; `GET /contracts/{id}` (kèm `preview_pages: [url]` – ảnh mẫu tĩnh `/static/contract-sample-{1,2}.png`);
  `POST /contracts/{id}/sign/start {signature_png_b64, face_png_b64}` → face match mock → `{challenge_id, method:"SMS"|"SMART_OTP"}`;
  `POST /contracts/{id}/sign/confirm {challenge_id?, otp}` → status `PENDING_APPROVAL`, `econtract_ref`;
  `POST /contracts/{id}/cancel`; dev-only `POST /dev/contracts/{id}/approve` → `ACTIVE`, sinh `Installment` từ ngày approve; `POST /dev/installments/{id}/pay`.
- Router `/dev` chỉ mount khi `app_env in {dev,test}`.

- [ ] Step 1: Tests: luồng ký đầy đủ → PENDING_APPROVAL; ký lại → 409 `INVALID_STATE`; contract người khác → 404; OTP sai → OTP_INVALID và vẫn UNSIGNED; Smart OTP bật thì method SMART_OTP và chấp nhận TOTP; approve tạo đúng số installment; cancel ACTIVE → 409.
- [ ] Step 2–5: FAIL → implement → PASS → commit `feat(backend): contract signing`.

### Task 7: Loan tracking & notifications

**Files:**
- Create: `backend/app/models/notification.py` (`Notification`: user_id, type `DUE_SOON|CONTRACT_STATUS|SYSTEM`, title, body, data JSON, read_at, dedupe_key unique)
- Create: `backend/app/integrations/push.py` (`PushSender`, mock), `backend/app/services/notifications.py`, `backend/app/api/notifications.py`, `backend/app/jobs.py`
- Modify: `backend/app/api/loans.py` (tracking endpoints), `backend/app/services/contracts.py` (gửi CONTRACT_STATUS khi đổi trạng thái)
- Test: `backend/tests/test_tracking.py`, `backend/tests/test_notifications.py`

**Interfaces:**
- Endpoints: `GET /loans` (contracts ACTIVE/SETTLED + `next_due`); `GET /loans/{id}` (thông tin chung + `due_soon_notice`); `GET /loans/{id}/schedule`; `GET /loans/{id}/payment-info` (STK SNF fake, nội dung CK = mã HĐ);
  `GET /notifications?page=`; `POST /notifications/{id}/read`; `POST /notifications/read-all`; `GET /notifications/unread-count`.
- Produces: `send_due_reminders(db, today: date) -> int` (kỳ chưa trả, due trong [today, today+3], dedupe_key `due:{installment_id}`); CLI `uv run python -m app.jobs due-reminders`.
- Trả kỳ cuối → contract `SETTLED`.

- [ ] Step 1: Tests: reminders tạo 1 lần, chạy lại = 0; kỳ đã trả không nhắc; unread-count giảm sau read; trả hết kỳ → SETTLED; ký/approve sinh notification CONTRACT_STATUS.
- [ ] Step 2–5: FAIL → implement → PASS → commit `feat(backend): loan tracking and notifications`.

## Phase B – Mobile (Expo)

Mobile test strategy: jest-expo unit tests cho logic thuần (validators, format tiền, schedule hiển thị, api client refresh), không snapshot màn hình. Mỗi task verify thêm bằng `npx tsc --noEmit` và chạy app trên simulator iOS.

### Task 8: Expo scaffold, design system, i18n, API client, auth store

**Files:**
- Create: `mobile/` bằng `npx create-expo-app@latest mobile -t default` rồi dọn template.
- Create: `mobile/src/theme/{colors.ts,spacing.ts}`, `mobile/src/ui/{Button,TextField,OtpInput,PinInput,Screen,Header,Card,StatusBadge,Checkbox,ListItem}.tsx`,
  `mobile/src/i18n/{index.ts,vi.json,en.json}`, `mobile/src/lib/{api.ts,format.ts,validators.ts,storage.ts}`, `mobile/src/stores/auth.ts`
- Test: `mobile/src/lib/__tests__/{format.test.ts,validators.test.ts,api.test.ts}`

**Interfaces:**
- Produces: `api` (axios, baseURL `EXPO_PUBLIC_API_URL` mặc định `http://localhost:8000/api/v1`, gắn Bearer, 401 → gọi refresh một lần rồi retry, thất bại → `useAuth.getState().logout()`); `ApiError {code,message}`;
  `formatVnd(n:number)->"20.000.000đ"`; `amountInWordsVi(n)->"Hai mươi triệu đồng"`; `isPhone`, `isStrongPassword`, `isPin`;
  `useAuth` (zustand: `accessToken, refreshToken, user, setTokens, logout, rememberedPhone`), token lưu `expo-secure-store`.

- [ ] Step 1: Tests: `formatVnd(20000000)==="20.000.000đ"`; `amountInWordsVi(20000000)==="Hai mươi triệu đồng"`; validators theo Global Constraints; api refresh-once (mock adapter: 401 → refresh → retry thành công; refresh 401 → logout gọi 1 lần).
- [ ] Step 2: `npx jest` → FAIL. Step 3: implement. Step 4: PASS + `npx tsc --noEmit`. Step 5: commit `feat(mobile): scaffold, ui kit, i18n, api client`.

### Task 9: Onboarding, Signup, eKYC, Login, Forgot password

**Files:** `mobile/app/(auth)/{onboarding,prelogin,signup,otp,set-password,login,forgot-password,reset-password}.tsx`, `mobile/app/(kyc)/{intro,selfie,id-card,processing,review,success}.tsx`, `mobile/src/features/auth/api.ts`, `mobile/src/features/kyc/api.ts`

**Interfaces:** Consumes Task 2–4 endpoints. Routing gate trong `mobile/app/_layout.tsx`: chưa token → `(auth)`; user `PENDING_KYC` → `(kyc)/intro`; ACTIVE → `(tabs)`.
Login lần 2: nếu `rememberedPhone` → màn login hiển thị "Xin chào <tên>" chỉ nhập password + nút sinh trắc học (nếu bật).

- [ ] Steps: implement màn hình theo `Onboarding.docx` mục Onboarding/Pre Login/Signup/eKYC/Login/Login 2nd time; test `features/auth/__tests__/routing.test.ts` cho hàm `resolveRoute(state)->'/(auth)/prelogin'|'/(kyc)/intro'|'/(tabs)'`; tsc; chạy simulator luồng signup→KYC→home với OTP 123456; commit.

### Task 10: Home + Đăng ký khoản vay

**Files:** `mobile/app/(tabs)/{_layout,index,notifications,qr,profile}.tsx`, `mobile/app/loan/{new,complete,result}.tsx`, `mobile/src/features/loans/{api.ts,LoanForm.tsx,PaymentDayPicker.tsx,BankPicker.tsx}`

**Interfaces:** Consumes Task 5. Bước 1: chọn gói, số tiền (hiện chữ), kỳ hạn (Tháng/Năm stepper), ngày trả (1–28), xem tính góp (quote), mã chuyên viên. Bước 2: ngân hàng, STK, upload ảnh, thông tin chủ hồ sơ (read-only từ /me), checkbox điều khoản.
- [ ] Steps: test `termToMonths(6,'year')===72`, `termToMonths(6,'month')===6`; implement; tsc; simulator; commit.

### Task 11: Ký hợp đồng

**Files:** `mobile/app/contracts/{index,[id],preview,sign-face,sign-draw,sign-otp,sign-result}.tsx`, `mobile/src/features/contracts/api.ts`

**Interfaces:** Consumes Task 6. List có tab filter (Tất cả/Chưa ký/Chờ phê duyệt/Đã hủy) kèm count; preview ảnh hợp đồng zoom được; face (expo-image-picker camera front) → vẽ chữ ký (react-native-signature-canvas) → OTP (SMS hoặc Smart OTP tự sinh bằng `otpauth` từ secret trong secure store).
- [ ] Steps: test `generateTotp(secret, time)` khớp vector RFC 6238 (SHA1, `12345678901234567890` base32, t=59 → `287082`); implement; tsc; simulator; commit.

### Task 12: Theo dõi khoản vay + Thông báo

**Files:** `mobile/app/loans/{index,[id]}.tsx` (tab Thông tin chung / Lịch thanh toán), `mobile/app/loans/payment-info.tsx`, `mobile/src/features/notifications/api.ts`, badge unread trên tab.
- [ ] Steps: implement; tsc; simulator kiểm tra sau `/dev/contracts/{id}/approve` và chạy job reminders; commit.

### Task 13: Profile & bảo mật

**Files:** `mobile/app/profile/{info,change-password,change-pin,forgot-pin,language,contact,biometric,smart-otp,create-pin}.tsx`, `mobile/app/error.tsx`, `mobile/app/(tabs)/qr.tsx` (màn "đang thử nghiệm").
**Interfaces:** Consumes Task 3–4. Biometric bật → `expo-local-authentication` xác thực rồi lưu cờ + refresh token dưới key `bio_refresh`; Face/Touch tuỳ thiết bị. Đổi ngôn ngữ cập nhật i18n + `PATCH /me`. Đăng xuất gọi `/auth/logout` và xoá secure store (giữ `rememberedPhone`).
- [ ] Steps: implement; tsc; simulator; commit.

### Task 14: Hoàn thiện
- [ ] `README.md` (chạy db, backend, mobile, tài khoản demo seed `0912345678 / Snf12345`, PIN `123456`), `uv run python -m app.seed --demo` tạo user demo ACTIVE + 1 HĐ mỗi trạng thái.
- [ ] Toàn bộ `uv run pytest` + `npx jest` + `npx tsc --noEmit` xanh; commit.
