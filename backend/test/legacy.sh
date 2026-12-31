#!/usr/bin/env bash
# Executado exclusivamente pelo provisionador descartável.
set -euo pipefail
container=${FINANCE_TEST_CONTAINER:?}
sql() {
  docker exec -i "$container" psql -U postgres -d legacy -v ON_ERROR_STOP=1 -At "$@"
}
expect_state() {
  local actual
  actual=$(sql < database/purchase-state.sql)
  if [[ "$actual" != "$1" ]]; then
    echo "Expected $1, got $actual" >&2
    exit 1
  fi
}
docker exec "$container" createdb -U postgres legacy
migration=prisma/migrations/20261230170000_align_purchase_start_month/migration.sql
expect_blocked() {
  local error
  if error=$(sql < "$migration" 2>&1); then
    echo "Unexpected migration success" >&2
    exit 1
  fi
  [[ "$error" == *"$1"* ]] || { echo "$error" >&2; exit 1; }
}
expect_state blocked
sql < database/001_init.sql
expect_state bridge-required
sql <<'SQL'
INSERT INTO "User" (email, password) VALUES ('legacy@example.test', 'synthetic');
INSERT INTO "CreditCard" (name, "userId") VALUES ('A', 1);
INSERT INTO "Purchase" (description, "totalAmount", installments, "cardId", "purchaseDate")
VALUES ('A', 10, 1, 1, '2026-12-31 23:59:59'), ('B', 20, 1, 1, '2026-12-01');
SQL
expect_blocked 'datas históricas'
expect_state bridge-required
sql <<'SQL'
-- Simula uma ponte em andamento e um conflito pré-existente.
ALTER TABLE "Purchase" ADD COLUMN "startMonth" timestamp;
UPDATE "Purchase" SET "startMonth" = '2027-01-01' WHERE id = 2;
SQL
expect_state compare-both
expect_blocked 'Purchase ambígua'
for pass in 1 2; do
  sql <<'SQL'
UPDATE "Purchase" SET "startMonth" = date_trunc('month', "purchaseDate") WHERE "startMonth" IS NULL;
SQL
done
sql <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM "Purchase" WHERE id = 1 AND "startMonth" = '2026-12-01'
                 AND "purchaseDate" = '2026-12-31 23:59:59')
     OR NOT EXISTS (SELECT FROM "Purchase" WHERE id = 2 AND "startMonth" = '2027-01-01') THEN
    RAISE EXCEPTION 'Backfill changed original or conflicting values';
  END IF;
  IF (SELECT count(*) FROM "Purchase" WHERE "startMonth" <> date_trunc('month', "purchaseDate")) <> 1 THEN
    RAISE EXCEPTION 'Conflict not detected';
  END IF;
END $$;
SQL
