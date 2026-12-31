#!/usr/bin/env bash
# Backup lógico da aplicação, não do projeto Supabase inteiro.
set -euo pipefail
umask 077
image=postgres:17-alpine
root="$HOME/finance-backups"
mkdir -p "$root"
folder=$(mktemp -d "$root/$(date -u +%Y%m%dT%H%M%SZ)-XXXXXXXX")
echo "Destino privado: $folder"
if [[ ${1:-} == --test ]]; then
  source_db=$(docker run --rm -d --network none -e POSTGRES_HOST_AUTH_METHOD=trust "$image")
  trap 'docker stop "$source_db" >/dev/null' EXIT
  until docker exec "$source_db" pg_isready -h 127.0.0.1 -U postgres >/dev/null; do sleep 1; done
  for migration in "$(dirname "$0")"/../prisma/migrations/*/migration.sql; do
    docker exec -i "$source_db" psql -Xq -U postgres -v ON_ERROR_STOP=1 < "$migration"
  done
  docker exec "$source_db" psql -Xq -U postgres -c "INSERT INTO \"User\" (email,password) VALUES ('test@example.invalid','synthetic')"
  docker exec "$source_db" pg_dump -U postgres -Fc -n public postgres > "$folder/public.partial"
  docker stop "$source_db" >/dev/null
  trap - EXIT
else
  read -rp 'Caminho do certificado CA baixado do painel Supabase (WSL ou Windows): ' ca
  ca=${ca%\"}
  ca=${ca#\"}
  if [[ $ca =~ ^[A-Za-z]: ]]; then ca=$(wslpath -u "$ca"); fi
  if [[ ! -f $ca || ! -r $ca ]] || ! grep -q '^-----BEGIN CERTIFICATE-----' "$ca"; then
    echo 'Certificado PEM não encontrado. Confira Database Settings > SSL Configuration.' >&2
    exit 1
  fi
  ca=$(realpath -- "$ca")
  read -rp 'Host do Session Pooler (somente hostname): ' host
  read -rp 'Usuário do Session Pooler (postgres.<projeto>): ' user
  [[ $host =~ ^[a-zA-Z0-9.-]+\.pooler\.supabase\.com$ && $user =~ ^postgres\.[a-zA-Z0-9]+$ ]] || { echo 'Confira os campos do Session Pooler.' >&2; exit 1; }
  # A senha é solicitada diretamente pelo pg_dump; não passa pelo shell.
  docker run --rm -it --user "$(id -u):$(id -g)" -v "$folder:/backup" \
    --mount "type=bind,src=$ca,dst=/supabase-ca.crt,readonly" \
    -e PGSSLMODE=verify-full -e PGSSLROOTCERT=/supabase-ca.crt -e PGCONNECT_TIMEOUT=15 \
    -e PGOPTIONS='-c default_transaction_read_only=on' "$image" \
    pg_dump -W -h "$host" -p 5432 -U "$user" -d postgres -Fc -n public \
    --lock-wait-timeout=10s -f /backup/public.partial
fi
mv "$folder/public.partial" "$folder/public.dump"
cd "$folder"
sha256sum public.dump > SHA256SUMS
echo 'Exportação concluída. Testando restauração local...'
clone=$(docker run --rm -d --network none -e POSTGRES_HOST_AUTH_METHOD=trust "$image")
trap 'docker stop "$clone" >/dev/null' EXIT
for attempt in {1..60}; do
  if docker exec "$clone" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi
  sleep 1
done
# Não reproduz permissões nem proprietários do serviço hospedado.
docker exec "$clone" psql -Xq -U postgres -v ON_ERROR_STOP=1 -c "DROP SCHEMA public RESTRICT"
docker exec -i "$clone" pg_restore --exit-on-error --no-owner --no-acl -U postgres -d postgres < public.dump 2>restore.log || {
  echo 'Restauração falhou. Consulte restore.log localmente; pode conter dados privados.' >&2
  exit 1
}
docker exec -i "$clone" psql -XqAt -U postgres -v ON_ERROR_STOP=1 <<'SQL'
SELECT 'User', count(*) FROM "User"
UNION ALL SELECT 'CreditCard', count(*) FROM "CreditCard"
UNION ALL SELECT 'Purchase', count(*) FROM "Purchase"
UNION ALL SELECT 'Installment', count(*) FROM "Installment"
UNION ALL SELECT 'Invoice', count(*) FROM "Invoice"
UNION ALL SELECT 'Goal', count(*) FROM "Goal";
SQL
sha256sum -c SHA256SUMS
echo 'Restauração local concluída. Ainda falta comparar com a origem.'
