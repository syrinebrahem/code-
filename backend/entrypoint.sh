#!/bin/sh
set -e

DB_HOST=${DB_HOST:-db}
DB_PORT=${DB_PORT:-5432}
RETRY=0
MAX_RETRY=${MAX_RETRY:-60}

echo "Attente de la base de données ${DB_HOST}:${DB_PORT}..."

until pg_isready -h "$DB_HOST" -p "$DB_PORT" -q; do
  RETRY=$((RETRY+1))
  if [ "$RETRY" -ge "$MAX_RETRY" ]; then
    echo "Timeout waiting for postgres"
    exit 1
  fi
  echo "Postgres indisponible, nouvelle tentative dans 2s..."
  sleep 2
done

echo "Postgres OK. Lancement de l'application..."
exec "$@"
