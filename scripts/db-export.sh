#!/usr/bin/env bash
# Export DB "snf" (đang chạy trong docker compose) ra docker/initdb/02-snf-data.sql.
# Chỉ giữ user demo (0912345678); bỏ refresh token / OTP vì là dữ liệu phiên.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=docker/initdb/02-snf-data.sql
DEMO_PHONE=${DEMO_PHONE:-0912345678}
dc() { docker compose exec -T db "$@"; }

dc psql -q -U snf -d postgres -c "DROP DATABASE IF EXISTS snf_export" -c "CREATE DATABASE snf_export OWNER snf"
dc pg_dump -U snf -d snf --no-owner --no-privileges | dc psql -q -U snf -d snf_export >/dev/null
dc psql -q -U snf -d snf_export -c "DELETE FROM users WHERE phone <> '$DEMO_PHONE'" -c "TRUNCATE refresh_tokens, otp_challenges"
dc pg_dump -U snf -d snf_export --no-owner --no-privileges --clean --if-exists > "$OUT"
dc psql -q -U snf -d postgres -c "DROP DATABASE snf_export"
echo "Đã export -> $OUT"
