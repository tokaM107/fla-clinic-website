#!/usr/bin/env bash
set -euo pipefail
umask 077

DB_NAME="${PGDATABASE:?Set PGDATABASE first}"
R2_ENDPOINT="${R2_ENDPOINT:?Set the R2 S3 endpoint}"
R2_BUCKET="${R2_BUCKET:?Set the private R2 bucket}"
BACKUP_RECIPIENT="${BACKUP_AGE_RECIPIENT:?Set the age public recipient key}"

if [[ ! "$DB_NAME" =~ ^[a-zA-Z_][a-zA-Z0-9_]{0,62}$ ]]; then
  echo "PGDATABASE must be a database name." >&2
  exit 1
fi

if [[ ! "$R2_ENDPOINT" =~ ^https://[a-fA-F0-9]{32}(\.(eu|us|fedramp))?\.r2\.cloudflarestorage\.com$ ]]; then
  echo "Use the HTTPS S3 endpoint shown in the R2 dashboard." >&2
  exit 1
fi

for tool in pg_dump age aws; do
  command -v "$tool" >/dev/null || { echo "Missing required tool: $tool" >&2; exit 1; }
done

# Write encrypted output only, and remove temporary files on success or failure.
TEMP_DIR=$(mktemp -d)
trap 'rm -f "$TEMP_DIR/backup.age"; rmdir "$TEMP_DIR"' EXIT
TIMESTAMP=$(date -u +%Y-%m-%dT%H-%M-%SZ)
OBJECT_KEY="postgres/$DB_NAME/${DB_NAME}_${TIMESTAMP}_${TEMP_DIR##*.}.backup.age"

pg_dump -Fc --dbname "$DB_NAME" | age -r "$BACKUP_RECIPIENT" -o "$TEMP_DIR/backup.age"

aws s3 cp "$TEMP_DIR/backup.age" "s3://$R2_BUCKET/$OBJECT_KEY" \
  --endpoint-url "$R2_ENDPOINT" --region auto --only-show-errors

echo "Encrypted backup uploaded: s3://$R2_BUCKET/$OBJECT_KEY"
