-- Up Migration
ALTER TABLE invoice_records
  ALTER COLUMN provider_reference DROP NOT NULL;

-- Down Migration
ALTER TABLE invoice_records
  ALTER COLUMN provider_reference SET NOT NULL;
