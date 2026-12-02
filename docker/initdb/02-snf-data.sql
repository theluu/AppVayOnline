--
-- PostgreSQL database dump
--

\restrict Zy4FJKKId4IjryDySxkOngiyVDMULIEsC3oOg4BEIXK37wAbJRMPLJcCz1aGqY3

-- Dumped from database version 16.16 (Debian 16.16-1.pgdg13+1)
-- Dumped by pg_dump version 16.16 (Debian 16.16-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.refresh_tokens DROP CONSTRAINT IF EXISTS refresh_tokens_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.kyc_submissions DROP CONSTRAINT IF EXISTS kyc_submissions_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.installments DROP CONSTRAINT IF EXISTS installments_contract_id_fkey;
ALTER TABLE IF EXISTS ONLY public.devices DROP CONSTRAINT IF EXISTS devices_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.contracts DROP CONSTRAINT IF EXISTS contracts_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.contracts DROP CONSTRAINT IF EXISTS contracts_product_id_fkey;
ALTER TABLE IF EXISTS ONLY public.contracts DROP CONSTRAINT IF EXISTS contracts_bank_id_fkey;
DROP INDEX IF EXISTS public.ix_users_phone;
DROP INDEX IF EXISTS public.ix_refresh_tokens_user_id;
DROP INDEX IF EXISTS public.ix_refresh_tokens_family_id;
DROP INDEX IF EXISTS public.ix_otp_challenges_phone;
DROP INDEX IF EXISTS public.ix_notifications_user_id;
DROP INDEX IF EXISTS public.ix_kyc_submissions_user_id;
DROP INDEX IF EXISTS public.ix_installments_due_date;
DROP INDEX IF EXISTS public.ix_installments_contract_id;
DROP INDEX IF EXISTS public.ix_devices_user_id;
DROP INDEX IF EXISTS public.ix_contracts_user_id;
DROP INDEX IF EXISTS public.ix_contracts_status;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_customer_code_key;
ALTER TABLE IF EXISTS ONLY public.refresh_tokens DROP CONSTRAINT IF EXISTS refresh_tokens_token_hash_key;
ALTER TABLE IF EXISTS ONLY public.refresh_tokens DROP CONSTRAINT IF EXISTS refresh_tokens_pkey;
ALTER TABLE IF EXISTS ONLY public.otp_challenges DROP CONSTRAINT IF EXISTS otp_challenges_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_dedupe_key_key;
ALTER TABLE IF EXISTS ONLY public.loan_products DROP CONSTRAINT IF EXISTS loan_products_pkey;
ALTER TABLE IF EXISTS ONLY public.loan_products DROP CONSTRAINT IF EXISTS loan_products_code_key;
ALTER TABLE IF EXISTS ONLY public.kyc_submissions DROP CONSTRAINT IF EXISTS kyc_submissions_pkey;
ALTER TABLE IF EXISTS ONLY public.installments DROP CONSTRAINT IF EXISTS installments_pkey;
ALTER TABLE IF EXISTS ONLY public.devices DROP CONSTRAINT IF EXISTS devices_user_id_device_id_key;
ALTER TABLE IF EXISTS ONLY public.devices DROP CONSTRAINT IF EXISTS devices_pkey;
ALTER TABLE IF EXISTS ONLY public.contracts DROP CONSTRAINT IF EXISTS contracts_pkey;
ALTER TABLE IF EXISTS ONLY public.contracts DROP CONSTRAINT IF EXISTS contracts_code_key;
ALTER TABLE IF EXISTS ONLY public.banks DROP CONSTRAINT IF EXISTS banks_pkey;
ALTER TABLE IF EXISTS ONLY public.banks DROP CONSTRAINT IF EXISTS banks_code_key;
ALTER TABLE IF EXISTS ONLY public.alembic_version DROP CONSTRAINT IF EXISTS alembic_version_pkc;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.refresh_tokens;
DROP TABLE IF EXISTS public.otp_challenges;
DROP TABLE IF EXISTS public.notifications;
DROP TABLE IF EXISTS public.loan_products;
DROP TABLE IF EXISTS public.kyc_submissions;
DROP TABLE IF EXISTS public.installments;
DROP TABLE IF EXISTS public.devices;
DROP TABLE IF EXISTS public.contracts;
DROP TABLE IF EXISTS public.banks;
DROP TABLE IF EXISTS public.alembic_version;
SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alembic_version; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);


--
-- Name: banks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.banks (
    code character varying(20) NOT NULL,
    short_name character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    id uuid NOT NULL
);


--
-- Name: contracts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contracts (
    code character varying(9) NOT NULL,
    user_id uuid NOT NULL,
    product_id uuid NOT NULL,
    amount bigint NOT NULL,
    term_months integer NOT NULL,
    payment_day integer NOT NULL,
    monthly_rate numeric(6,4) NOT NULL,
    staff_code character varying(30),
    bank_id uuid NOT NULL,
    account_number character varying(30) NOT NULL,
    attachment_keys json NOT NULL,
    status character varying(20) NOT NULL,
    signature_key character varying(255),
    face_key character varying(255),
    signed_at timestamp with time zone,
    approved_at timestamp with time zone,
    cancelled_at timestamp with time zone,
    settled_at timestamp with time zone,
    econtract_ref character varying(64),
    id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: devices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.devices (
    user_id uuid NOT NULL,
    device_id character varying(100) NOT NULL,
    platform character varying(10),
    push_token character varying(255),
    biometric_enabled boolean NOT NULL,
    smart_otp_secret character varying(64),
    id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    smart_otp_failures integer DEFAULT 0 NOT NULL,
    smart_otp_last_counter bigint
);


--
-- Name: installments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.installments (
    contract_id uuid NOT NULL,
    seq integer NOT NULL,
    due_date date NOT NULL,
    principal bigint NOT NULL,
    interest bigint NOT NULL,
    amount bigint NOT NULL,
    paid_at timestamp with time zone,
    id uuid NOT NULL
);


--
-- Name: kyc_submissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.kyc_submissions (
    user_id uuid NOT NULL,
    front_key character varying(255) NOT NULL,
    back_key character varying(255) NOT NULL,
    selfie_key character varying(255) NOT NULL,
    extracted json,
    face_score double precision,
    status character varying(20) NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: loan_products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.loan_products (
    code character varying(30) NOT NULL,
    name character varying(100) NOT NULL,
    name_en character varying(100) NOT NULL,
    icon character varying(30) NOT NULL,
    sort_order integer NOT NULL,
    min_amount bigint NOT NULL,
    max_amount bigint NOT NULL,
    max_term_months integer NOT NULL,
    monthly_rate numeric(6,4) NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    user_id uuid NOT NULL,
    type character varying(30) NOT NULL,
    title character varying(255) NOT NULL,
    body character varying(1000) NOT NULL,
    data json NOT NULL,
    read_at timestamp with time zone,
    dedupe_key character varying(100),
    id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: otp_challenges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.otp_challenges (
    phone character varying(10) NOT NULL,
    purpose character varying(30) NOT NULL,
    code_hash character varying(100) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    attempts integer NOT NULL,
    verified_at timestamp with time zone,
    ref character varying(64),
    id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: refresh_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.refresh_tokens (
    user_id uuid NOT NULL,
    token_hash character varying(64) NOT NULL,
    family_id uuid NOT NULL,
    device_id character varying(100),
    expires_at timestamp with time zone NOT NULL,
    used_at timestamp with time zone,
    revoked_at timestamp with time zone,
    id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    phone character varying(10) NOT NULL,
    email character varying(255),
    password_hash character varying(100),
    pin_hash character varying(100),
    status character varying(20) NOT NULL,
    customer_code character varying(11) NOT NULL,
    language character varying(2) NOT NULL,
    full_name character varying(255),
    dob date,
    gender character varying(10),
    id_number character varying(20),
    id_issue_date date,
    id_issue_place character varying(255),
    hometown character varying(255),
    address character varying(500),
    id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    pin_failed_attempts integer DEFAULT 0 NOT NULL
);


--
-- Data for Name: alembic_version; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.alembic_version (version_num) FROM stdin;
d69b29c8450b
\.


--
-- Data for Name: banks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.banks (code, short_name, name, id) FROM stdin;
VCB	Vietcombank	Ngân hàng TMCP Ngoại thương Việt Nam	9cb61f4e-48ae-499e-921d-27041023dba5
CTG	VietinBank	Ngân hàng TMCP Công thương Việt Nam	9696f42e-e8c2-41f7-955d-0e35e08513fa
BIDV	BIDV	Ngân hàng TMCP Đầu tư và Phát triển Việt Nam	394245d5-d071-40c6-9df3-127d27294ab6
AGR	Agribank	Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam	9572e3d0-b429-4a00-968b-a10af6b892dd
TCB	Techcombank	Ngân hàng TMCP Kỹ thương Việt Nam	d710e377-887d-43a5-a88f-841f9990b2a5
MB	MB Bank	Ngân hàng TMCP Quân đội	8fdb9060-3367-46a0-a92f-102c40356464
ACB	ACB	Ngân hàng TMCP Á Châu	a3b60dea-e168-4a00-b264-83e5fdded234
VPB	VPBank	Ngân hàng TMCP Việt Nam Thịnh Vượng	2d3f6c8e-6d68-4a6c-bf7a-ee252cfb0aa2
STB	Sacombank	Ngân hàng TMCP Sài Gòn Thương Tín	630bdc8c-fe21-4b73-9b6b-3094e3d0fca2
TPB	TPBank	Ngân hàng TMCP Tiên Phong	58faa77e-8931-4ba3-b948-9816156f220d
\.


--
-- Data for Name: contracts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contracts (code, user_id, product_id, amount, term_months, payment_day, monthly_rate, staff_code, bank_id, account_number, attachment_keys, status, signature_key, face_key, signed_at, approved_at, cancelled_at, settled_at, econtract_ref, id, created_at, updated_at) FROM stdin;
HD9650408	65531a3d-220c-49db-ac1a-96694c8474d7	3058796b-cdfd-41c7-a58a-6e276c998411	20000000	12	10	0.0130	\N	9cb61f4e-48ae-499e-921d-27041023dba5	0071000123456	[]	UNSIGNED	\N	\N	\N	\N	\N	\N	\N	64a2d45f-e387-4da1-a938-51e36aeeec3f	2026-11-24 07:18:03.88424+00	2026-11-24 07:18:03.884246+00
HD8988244	65531a3d-220c-49db-ac1a-96694c8474d7	a69d074b-de51-4764-b258-43e9f591ccd1	10000000	6	15	0.0150	\N	9cb61f4e-48ae-499e-921d-27041023dba5	0071000123456	[]	PENDING_APPROVAL	\N	\N	2026-11-24 07:18:03.913356+00	\N	\N	\N	\N	4bcf5449-a8c2-4703-96cc-71670a0f36ec	2026-11-24 07:18:03.905638+00	2026-11-24 07:18:03.914407+00
HD5529654	65531a3d-220c-49db-ac1a-96694c8474d7	9a803faa-f409-403a-b204-f0aef4943005	30000000	12	27	0.0140	\N	9cb61f4e-48ae-499e-921d-27041023dba5	0071000123456	[]	ACTIVE	\N	\N	2026-11-24 07:18:03.951261+00	2026-11-24 07:18:03.974259+00	\N	\N	\N	768e4ec9-67b6-4574-b403-0b3627f14e3b	2026-11-24 07:18:03.941426+00	2026-11-24 07:18:03.975283+00
HD7486028	65531a3d-220c-49db-ac1a-96694c8474d7	3058796b-cdfd-41c7-a58a-6e276c998411	5000000	3	5	0.0130	\N	9cb61f4e-48ae-499e-921d-27041023dba5	0071000123456	[]	SETTLED	\N	\N	2026-11-24 07:18:04.026665+00	2026-11-24 07:18:04.047102+00	\N	2026-11-24 07:18:04.080154+00	\N	8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2	2026-11-24 07:18:04.011927+00	2026-11-24 07:18:04.08284+00
HD5163421	65531a3d-220c-49db-ac1a-96694c8474d7	85cdce40-3664-482e-a1b4-68be6c68c3db	50000000	24	20	0.0120	\N	9cb61f4e-48ae-499e-921d-27041023dba5	0071000123456	[]	CANCELLED	\N	\N	\N	\N	2026-11-24 07:18:04.125739+00	\N	\N	75cba83a-c171-4425-9312-e180acf289dd	2026-11-24 07:18:04.117942+00	2026-11-24 07:18:04.126506+00
\.


--
-- Data for Name: devices; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.devices (user_id, device_id, platform, push_token, biometric_enabled, smart_otp_secret, id, created_at, updated_at, smart_otp_failures, smart_otp_last_counter) FROM stdin;
65531a3d-220c-49db-ac1a-96694c8474d7	dev-mwuwgy21-pv1kfv3q	web	\N	f	\N	4443e246-1b48-44be-a607-401040522742	2026-11-24 16:19:42.486488+00	2026-11-24 16:19:42.492472+00	0	\N
65531a3d-220c-49db-ac1a-96694c8474d7	dev-mwuxchcz-s0ah9yvk	web	\N	f	\N	4cf3eb5f-dae9-40e6-86e5-38542db0ca19	2026-11-24 16:44:00.299279+00	2026-11-24 16:44:00.303925+00	0	\N
65531a3d-220c-49db-ac1a-96694c8474d7	dev-mwuxtsiu-xyuheset	web	\N	f	\N	9765e57d-08fc-4d47-a255-cf82ac661aa6	2026-11-24 16:57:27.781213+00	2026-11-24 16:57:27.78326+00	0	\N
\.


--
-- Data for Name: installments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.installments (contract_id, seq, due_date, principal, interest, amount, paid_at, id) FROM stdin;
768e4ec9-67b6-4574-b403-0b3627f14e3b	2	2026-11-27	2345682	387614	2733296	\N	15b0eeea-17f4-4bd6-95e4-46de10ea0d40
768e4ec9-67b6-4574-b403-0b3627f14e3b	3	2026-12-27	2378522	354774	2733296	\N	bb3fe9e0-4e54-4051-bcc2-65e281ca9bb4
768e4ec9-67b6-4574-b403-0b3627f14e3b	4	2027-01-27	2411821	321475	2733296	\N	d3af99bd-81e0-4b45-bdd8-07d065bcead8
768e4ec9-67b6-4574-b403-0b3627f14e3b	5	2027-02-27	2445586	287710	2733296	\N	3a72e971-c47c-437e-bc71-6cd796ed7b56
768e4ec9-67b6-4574-b403-0b3627f14e3b	6	2027-03-27	2479825	253471	2733296	\N	39ad7405-1519-4876-8a7d-ed4d8886f6af
768e4ec9-67b6-4574-b403-0b3627f14e3b	7	2027-04-27	2514542	218754	2733296	\N	dea4807c-3545-478e-baf3-342b1e7f724c
768e4ec9-67b6-4574-b403-0b3627f14e3b	8	2027-05-27	2549746	183550	2733296	\N	c807db47-7a38-4e58-861f-3e193785465e
768e4ec9-67b6-4574-b403-0b3627f14e3b	9	2027-06-27	2585442	147854	2733296	\N	c75a0464-6286-47ed-921f-f463dd27c4e0
768e4ec9-67b6-4574-b403-0b3627f14e3b	10	2027-07-27	2621638	111658	2733296	\N	595d53ce-51bd-4263-be6d-8c26adfbda9a
768e4ec9-67b6-4574-b403-0b3627f14e3b	11	2027-08-27	2658341	74955	2733296	\N	3c3af3d8-03db-498f-9f33-63638ff7a627
768e4ec9-67b6-4574-b403-0b3627f14e3b	12	2027-09-27	2695559	37738	2733297	\N	70b668ac-8d6e-4aef-a7a7-8c7f5a43bb8a
768e4ec9-67b6-4574-b403-0b3627f14e3b	1	2026-10-27	2313296	420000	2733296	2026-11-24 07:18:03.998559+00	1a13f5dd-2d4e-4203-83db-ed99d7154bd1
8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2	1	2026-08-05	1645187	65000	1710187	2026-11-24 07:18:04.067786+00	68ef0ec1-ce97-4aff-b1c2-44ece15ce254
8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2	2	2026-09-05	1666574	43613	1710187	2026-11-24 07:18:04.072151+00	a3d573e1-be11-46ad-a6a5-9aa43ed30ea0
8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2	3	2026-10-05	1688239	21947	1710186	2026-11-24 07:18:04.080093+00	59f6e4b8-25b4-4d9c-a1d6-6991f70f814a
\.


--
-- Data for Name: kyc_submissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.kyc_submissions (user_id, front_key, back_key, selfie_key, extracted, face_score, status, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: loan_products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.loan_products (code, name, name_en, icon, sort_order, min_amount, max_amount, max_term_months, monthly_rate, id, created_at, updated_at) FROM stdin;
STUDENT	Gói vay Sinh viên	Student loan	student	0	1000000	30000000	24	0.0150	a69d074b-de51-4764-b258-43e9f591ccd1	2026-11-20 07:21:22.373892+00	2026-11-20 07:21:22.373897+00
WORKER	Gói vay Người đi làm	Salaried loan	worker	1	1000000	100000000	36	0.0130	3058796b-cdfd-41c7-a58a-6e276c998411	2026-11-20 07:21:22.373918+00	2026-11-20 07:21:22.373919+00
DRIVER	Gói vay Tài xế công nghệ	Ride-hailing driver loan	driver	2	1000000	50000000	24	0.0140	9a803faa-f409-403a-b204-f0aef4943005	2026-11-20 07:21:22.373924+00	2026-11-20 07:21:22.373925+00
HOUSEHOLD	Gói vay Hộ kinh doanh	Household business loan	household	3	5000000	300000000	48	0.0120	85cdce40-3664-482e-a1b4-68be6c68c3db	2026-11-20 07:21:22.373929+00	2026-11-20 07:21:22.37393+00
ENTERPRISE	Gói vay Doanh nghiệp	Enterprise loan	enterprise	4	10000000	1000000000	60	0.0110	424fab7e-7c62-42ef-b993-2b0c94745fe3	2026-11-20 07:21:22.373934+00	2026-11-20 07:21:22.373935+00
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (user_id, type, title, body, data, read_at, dedupe_key, id, created_at, updated_at) FROM stdin;
65531a3d-220c-49db-ac1a-96694c8474d7	CONTRACT_STATUS	Đã ký hợp đồng	Hợp đồng HD8988244 đã ký thành công và đang chờ phê duyệt.	{"contract_id": "4bcf5449-a8c2-4703-96cc-71670a0f36ec", "status": "PENDING_APPROVAL"}	\N	status:4bcf5449-a8c2-4703-96cc-71670a0f36ec:PENDING_APPROVAL	2860f268-0f9a-42d7-8cd2-e9252958ad20	2026-11-24 07:18:03.927149+00	2026-11-24 07:18:03.927154+00
65531a3d-220c-49db-ac1a-96694c8474d7	CONTRACT_STATUS	Đã ký hợp đồng	Hợp đồng HD5529654 đã ký thành công và đang chờ phê duyệt.	{"contract_id": "768e4ec9-67b6-4574-b403-0b3627f14e3b", "status": "PENDING_APPROVAL"}	\N	status:768e4ec9-67b6-4574-b403-0b3627f14e3b:PENDING_APPROVAL	c2a6d3b0-1ba5-42cc-9c84-9b52baf46bae	2026-11-24 07:18:03.961001+00	2026-11-24 07:18:03.961006+00
65531a3d-220c-49db-ac1a-96694c8474d7	CONTRACT_STATUS	Khoản vay đã được giải ngân	Hợp đồng HD5529654 đã được phê duyệt và giải ngân.	{"contract_id": "768e4ec9-67b6-4574-b403-0b3627f14e3b", "status": "ACTIVE"}	\N	status:768e4ec9-67b6-4574-b403-0b3627f14e3b:ACTIVE	d506fdc5-bf85-4efa-8716-e824e5e94d4e	2026-11-24 07:18:03.986921+00	2026-11-24 07:18:03.986926+00
65531a3d-220c-49db-ac1a-96694c8474d7	CONTRACT_STATUS	Đã ký hợp đồng	Hợp đồng HD7486028 đã ký thành công và đang chờ phê duyệt.	{"contract_id": "8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2", "status": "PENDING_APPROVAL"}	\N	status:8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2:PENDING_APPROVAL	d0214ab5-7443-4413-b74a-5a6b9878d961	2026-11-24 07:18:04.035295+00	2026-11-24 07:18:04.035304+00
65531a3d-220c-49db-ac1a-96694c8474d7	CONTRACT_STATUS	Khoản vay đã được giải ngân	Hợp đồng HD7486028 đã được phê duyệt và giải ngân.	{"contract_id": "8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2", "status": "ACTIVE"}	\N	status:8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2:ACTIVE	5334b398-7d29-4feb-9b83-42cbf250ef1c	2026-11-24 07:18:04.059506+00	2026-11-24 07:18:04.059511+00
65531a3d-220c-49db-ac1a-96694c8474d7	CONTRACT_STATUS	Đã tất toán khoản vay	Hợp đồng HD7486028 đã được tất toán. Cảm ơn bạn!	{"contract_id": "8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2", "status": "SETTLED"}	\N	status:8d8c2f4f-35c6-4fe8-9cde-b28e4efda3b2:SETTLED	f0b85d30-22a5-4e29-a14d-26b15d98d758	2026-11-24 07:18:04.100757+00	2026-11-24 07:18:04.100763+00
65531a3d-220c-49db-ac1a-96694c8474d7	CONTRACT_STATUS	Hợp đồng đã huỷ	Hợp đồng HD5163421 đã được huỷ.	{"contract_id": "75cba83a-c171-4425-9312-e180acf289dd", "status": "CANCELLED"}	\N	status:75cba83a-c171-4425-9312-e180acf289dd:CANCELLED	59e5025b-66d7-4607-9b7a-2841d71500fe	2026-11-24 07:18:04.133284+00	2026-11-24 07:18:04.133288+00
65531a3d-220c-49db-ac1a-96694c8474d7	DUE_SOON	Sắp đến hạn thanh toán	Khoản vay HD5529654 cần thanh toán 2.733.296đ vào ngày 27/11/2026.	{"contract_id": "768e4ec9-67b6-4574-b403-0b3627f14e3b", "installment_id": "15b0eeea-17f4-4bd6-95e4-46de10ea0d40"}	\N	due:15b0eeea-17f4-4bd6-95e4-46de10ea0d40	e96c0f30-93ef-4547-8239-20a29cf341dd	2026-11-24 07:19:15.917439+00	2026-11-24 07:19:15.917444+00
\.


--
-- Data for Name: otp_challenges; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.otp_challenges (phone, purpose, code_hash, expires_at, attempts, verified_at, ref, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.refresh_tokens (user_id, token_hash, family_id, device_id, expires_at, used_at, revoked_at, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (phone, email, password_hash, pin_hash, status, customer_code, language, full_name, dob, gender, id_number, id_issue_date, id_issue_place, hometown, address, id, created_at, updated_at, pin_failed_attempts) FROM stdin;
0912345678	demo@snf.vn	$2b$12$YrRRbZN/tuLhdcmCtPpRXeVQ2hOAz9hrBZBkAKppD4AIpV6wnbbcm	$2b$12$Kg0i4z7bZuEPgwcnE14J0.WTNgJT9i/kHEAkB1Mh27qK1Jr.fVbRy	ACTIVE	KH257453763	vi	Nguyễn Văn An	1995-05-12	Nam	079095001234	2021-06-01	Cục Cảnh sát QLHC về TTXH	Hà Nội	12 Lê Lợi, Phường Bến Nghé, Quận 1, TP. HCM	65531a3d-220c-49db-ac1a-96694c8474d7	2026-11-24 07:18:03.583719+00	2026-11-24 07:18:03.862395+00	0
\.


--
-- Name: alembic_version alembic_version_pkc; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);


--
-- Name: banks banks_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banks
    ADD CONSTRAINT banks_code_key UNIQUE (code);


--
-- Name: banks banks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banks
    ADD CONSTRAINT banks_pkey PRIMARY KEY (id);


--
-- Name: contracts contracts_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_code_key UNIQUE (code);


--
-- Name: contracts contracts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_pkey PRIMARY KEY (id);


--
-- Name: devices devices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.devices
    ADD CONSTRAINT devices_pkey PRIMARY KEY (id);


--
-- Name: devices devices_user_id_device_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.devices
    ADD CONSTRAINT devices_user_id_device_id_key UNIQUE (user_id, device_id);


--
-- Name: installments installments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_pkey PRIMARY KEY (id);


--
-- Name: kyc_submissions kyc_submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.kyc_submissions
    ADD CONSTRAINT kyc_submissions_pkey PRIMARY KEY (id);


--
-- Name: loan_products loan_products_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loan_products
    ADD CONSTRAINT loan_products_code_key UNIQUE (code);


--
-- Name: loan_products loan_products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.loan_products
    ADD CONSTRAINT loan_products_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_dedupe_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_dedupe_key_key UNIQUE (dedupe_key);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: otp_challenges otp_challenges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.otp_challenges
    ADD CONSTRAINT otp_challenges_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_hash_key UNIQUE (token_hash);


--
-- Name: users users_customer_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_customer_code_key UNIQUE (customer_code);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: ix_contracts_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_contracts_status ON public.contracts USING btree (status);


--
-- Name: ix_contracts_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_contracts_user_id ON public.contracts USING btree (user_id);


--
-- Name: ix_devices_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_devices_user_id ON public.devices USING btree (user_id);


--
-- Name: ix_installments_contract_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_installments_contract_id ON public.installments USING btree (contract_id);


--
-- Name: ix_installments_due_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_installments_due_date ON public.installments USING btree (due_date);


--
-- Name: ix_kyc_submissions_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_kyc_submissions_user_id ON public.kyc_submissions USING btree (user_id);


--
-- Name: ix_notifications_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_notifications_user_id ON public.notifications USING btree (user_id);


--
-- Name: ix_otp_challenges_phone; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_otp_challenges_phone ON public.otp_challenges USING btree (phone);


--
-- Name: ix_refresh_tokens_family_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_refresh_tokens_family_id ON public.refresh_tokens USING btree (family_id);


--
-- Name: ix_refresh_tokens_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_refresh_tokens_user_id ON public.refresh_tokens USING btree (user_id);


--
-- Name: ix_users_phone; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_users_phone ON public.users USING btree (phone);


--
-- Name: contracts contracts_bank_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES public.banks(id);


--
-- Name: contracts contracts_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.loan_products(id);


--
-- Name: contracts contracts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: devices devices_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.devices
    ADD CONSTRAINT devices_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: installments installments_contract_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_contract_id_fkey FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON DELETE CASCADE;


--
-- Name: kyc_submissions kyc_submissions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.kyc_submissions
    ADD CONSTRAINT kyc_submissions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: refresh_tokens refresh_tokens_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict Zy4FJKKId4IjryDySxkOngiyVDMULIEsC3oOg4BEIXK37wAbJRMPLJcCz1aGqY3

