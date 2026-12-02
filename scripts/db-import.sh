#!/usr/bin/env bash
# Nạp lại docker/initdb/02-snf-data.sql vào DB "snf" (ghi đè dữ liệu hiện có).
set -euo pipefail
cd "$(dirname "$0")/.."
docker compose exec -T db psql -q -v ON_ERROR_STOP=1 -U snf -d snf < docker/initdb/02-snf-data.sql
echo "Đã import docker/initdb/02-snf-data.sql vào database snf"
