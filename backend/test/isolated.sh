#!/usr/bin/env bash
# Only the ephemeral container created here receives DDL and test writes.
set -euo pipefail
cd "$(dirname "$0")/.."
password=$(node -p 'crypto.randomUUID()')
container=$(docker run --rm -d -e POSTGRES_PASSWORD="$password" -p 127.0.0.1::5432 postgres:17-alpine)
trap 'docker stop "$container" >/dev/null' EXIT
port=$(docker port "$container" 5432/tcp | cut -d: -f2)
export DATABASE_URL="postgresql://postgres:$password@127.0.0.1:$port/postgres"
export REGISTER_KEY=$(node -p 'crypto.randomUUID()')
export JWT_SECRET=$(node -p 'crypto.randomUUID()')
export NODE_ENV=test COOKIE_SECURE=false CORS_ORIGINS=http://127.0.0.1:43102 TZ=America/Sao_Paulo
for i in {1..60}; do
  if docker exec "$container" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi
  sleep 1
done
if [[ ${1:-} == restrict ]]; then
  export TEST_RESTRICT=1
  node_modules/.bin/prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script |
    sed 's/ON DELETE CASCADE/ON DELETE NO ACTION/g' |
    docker exec -i "$container" psql -U postgres -v ON_ERROR_STOP=1
else
  node_modules/.bin/prisma migrate deploy
fi
docker exec -i "$container" psql -U postgres -v ON_ERROR_STOP=1 < database/inspect.sql > /dev/null
export FINANCE_TEST_CONTAINER="$container"
if [[ -z ${1:-} ]]; then
  node_modules/.bin/prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code
  [[ $(docker exec -i "$container" psql -U postgres -At -v ON_ERROR_STOP=1 < database/purchase-state.sql) == verify-current ]]
  # Already aligned, as on a manually updated installation: must be a no-op.
  docker exec -i "$container" psql -U postgres -v ON_ERROR_STOP=1 < prisma/migrations/20261230170000_align_purchase_start_month/migration.sql
  bash test/legacy.sh
fi
if [[ ${1:-} == runtime ]]; then
  bash test/runtime.sh
  exit 0
fi
if [[ ${1:-} == e2e ]]; then
  cd ../frontend
  node_modules/.bin/playwright test test/journey.spec.ts --workers=1
else
  node --test test/http.test.ts
fi
