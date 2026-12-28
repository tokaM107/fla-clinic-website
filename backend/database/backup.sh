#!/usr/bin/env bash

set -euo pipefail
umask 077

DB_NAME="${PGDATABASE:?Set PGDATABASE first}"
BACKUP_DIR="backups"
TIMESTAMP=$(date +%Y-%m-%d_%H-%M-%S)

mkdir -p "$BACKUP_DIR"

BACKUP_FILE="$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.backup"

pg_dump -Fc -d "$DB_NAME" -f "$BACKUP_FILE"

echo "Backup created: $BACKUP_FILE"
