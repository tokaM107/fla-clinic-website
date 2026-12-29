-- Up Migration
ALTER TABLE packages
  ADD COLUMN slug text,
  ADD COLUMN published boolean NOT NULL DEFAULT false,
  ADD COLUMN currency text CHECK (currency ~ '^[A-Z]{3}$');

UPDATE packages
SET slug = 'package-' || id::text;

ALTER TABLE packages
  ALTER COLUMN slug SET NOT NULL,
  ADD CONSTRAINT packages_slug_unique UNIQUE (slug),
  ADD CONSTRAINT packages_slug_format
    CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ADD CONSTRAINT packages_published_price_requires_currency
    CHECK (NOT published OR price IS NULL OR currency IS NOT NULL);

-- Down Migration
ALTER TABLE packages
  DROP CONSTRAINT packages_published_price_requires_currency,
  DROP CONSTRAINT packages_slug_format,
  DROP CONSTRAINT packages_slug_unique,
  DROP COLUMN currency,
  DROP COLUMN published,
  DROP COLUMN slug;
