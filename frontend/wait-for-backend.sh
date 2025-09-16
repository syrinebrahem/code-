#!/bin/sh
echo "Attente du backend..."
TRIES=0
MAX_TRIES=60   # ~2 min max
until nc -z backend 8000; do
    TRIES=$((TRIES+1))
    if [ $TRIES -ge $MAX_TRIES ]; then
        echo "Impossible de joindre le backend après plusieurs tentatives."
        exit 1
    fi
    echo "Backend indisponible, nouvelle tentative dans 2s..."
    sleep 2
done
echo "Backend OK, lancement de Nginx..."
exec nginx -g 'daemon off;'




