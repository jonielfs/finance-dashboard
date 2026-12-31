#!/usr/bin/env bash
# Called by isolated.sh after provisioning the disposable database.
set -euo pipefail
id=${FINANCE_TEST_CONTAINER:?}
[[ $id =~ ^[a-f0-9]{64}$ ]]
certs=$(mktemp -d)
trap 'unlink "$certs/server.key"; unlink "$certs/server.crt"; rmdir "$certs"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj /CN=localhost \
  -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' \
  -keyout "$certs/server.key" -out "$certs/server.crt" 2>/dev/null
docker cp "$certs/server.key" "$id:/tmp/server.key"
docker cp "$certs/server.crt" "$id:/tmp/server.crt"
docker exec "$id" chown postgres /tmp/server.key
docker exec "$id" chmod 600 /tmp/server.key
docker exec -i "$id" psql -Xq -v ON_ERROR_STOP=1 -U postgres <<'SQL'
ALTER SYSTEM SET ssl_cert_file = '/tmp/server.crt';
ALTER SYSTEM SET ssl_key_file = '/tmp/server.key';
ALTER SYSTEM SET ssl = on;
SELECT pg_reload_conf();
SQL
for i in {1..30}; do
  if [[ $(docker exec "$id" psql -U postgres -Atc 'SHOW ssl') == on ]]; then break; fi
  sleep 0.2
done
export DATABASE_URL="$DATABASE_URL?sslmode=verify-full&application_name=runtime_test"
export TEST_CA="$certs/server.crt"
node --test test/runtime.test.ts
