-- Up Migration
ALTER TABLE services
  ADD COLUMN slug text,
  ADD COLUMN currency text CHECK (currency ~ '^[A-Z]{3}$'),
  ADD COLUMN price_unit text CHECK (price_unit IN ('session', 'month')),
  ADD COLUMN policy_ar text,
  ADD COLUMN policy_en text,
  ADD COLUMN catalogue_price_note text;

UPDATE services SET slug = 'service-' || id::text;
ALTER TABLE services
  ALTER COLUMN slug SET NOT NULL,
  ADD CONSTRAINT services_slug_unique UNIQUE (slug),
  ADD CONSTRAINT services_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

-- Down Migration
ALTER TABLE services
  DROP COLUMN catalogue_price_note,
  DROP COLUMN policy_en,
  DROP COLUMN policy_ar,
  DROP COLUMN price_unit,
  DROP COLUMN currency,
  DROP COLUMN slug;
