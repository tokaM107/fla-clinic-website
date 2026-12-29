-- Up Migration
ALTER TABLE bookings DROP CONSTRAINT bookings_service_id_package_id_fkey;
ALTER TABLE packages RENAME COLUMN service_id TO legacy_service_id;
ALTER TABLE packages
  ALTER COLUMN legacy_service_id DROP NOT NULL,
  ADD COLUMN quote_stallion_fee_required boolean NOT NULL DEFAULT false,
  ADD COLUMN quote_transport_mode text NOT NULL DEFAULT 'none'
    CHECK (quote_transport_mode IN ('none', 'optional', 'required')),
  ADD COLUMN policy_ar text,
  ADD COLUMN policy_en text;

ALTER TABLE bookings
  ALTER COLUMN service_id DROP NOT NULL,
  ADD FOREIGN KEY (package_id) REFERENCES packages(id),
  ADD CONSTRAINT bookings_catalogue_item CHECK (
    CASE WHEN booking_method = 'package_request'
      THEN package_id IS NOT NULL AND service_id IS NULL
      ELSE service_id IS NOT NULL
    END
  ),
  ADD COLUMN package_inclusions jsonb;

UPDATE packages p SET
  quote_stallion_fee_required = s.quote_stallion_fee_required,
  quote_transport_mode = s.quote_transport_mode
FROM services s WHERE s.id = p.legacy_service_id;

CREATE TABLE package_horse_fees (
  package_id bigint NOT NULL REFERENCES packages(id),
  horse_id bigint NOT NULL REFERENCES horses(id),
  amount numeric(12,2) NOT NULL CHECK (amount >= 0 AND amount <> 'NaN'::numeric),
  currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  PRIMARY KEY (package_id, horse_id)
);

CREATE TABLE package_transport_fees (
  package_id bigint NOT NULL REFERENCES packages(id),
  region_code text NOT NULL CHECK (length(region_code) <= 60 AND region_code ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  amount numeric(12,2) NOT NULL CHECK (amount >= 0 AND amount <> 'NaN'::numeric),
  currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  PRIMARY KEY (package_id, region_code)
);

INSERT INTO package_horse_fees
SELECT p.id, f.horse_id, f.amount, f.currency
FROM packages p JOIN service_horse_fees f ON f.service_id = p.legacy_service_id;

INSERT INTO package_transport_fees
SELECT p.id, f.region_code, f.amount, f.currency
FROM packages p JOIN service_transport_fees f ON f.service_id = p.legacy_service_id;

-- Down Migration
-- Independent records cannot be represented by the previous schema.
DO $$
BEGIN
  IF EXISTS (SELECT FROM packages WHERE legacy_service_id IS NULL)
      OR EXISTS (SELECT FROM bookings WHERE service_id IS NULL)
      OR EXISTS (SELECT FROM packages WHERE policy_ar IS NOT NULL OR policy_en IS NOT NULL)
      OR EXISTS (
        SELECT p.id, p.quote_transport_mode, p.quote_stallion_fee_required FROM packages p
        EXCEPT
        SELECT p.id, s.quote_transport_mode, s.quote_stallion_fee_required
        FROM packages p JOIN services s ON s.id = p.legacy_service_id
      )
      OR EXISTS (
        SELECT * FROM package_horse_fees
        EXCEPT SELECT p.id, f.horse_id, f.amount, f.currency
          FROM packages p JOIN service_horse_fees f ON f.service_id = p.legacy_service_id
      )
      OR EXISTS (
        SELECT * FROM package_transport_fees
        EXCEPT SELECT p.id, f.region_code, f.amount, f.currency
          FROM packages p JOIN service_transport_fees f ON f.service_id = p.legacy_service_id
      )
  THEN
    RAISE EXCEPTION 'Rollback would discard independent package records or settings';
  END IF;
END $$;

DROP TABLE package_transport_fees;
DROP TABLE package_horse_fees;
ALTER TABLE bookings DROP COLUMN package_inclusions,
  DROP CONSTRAINT bookings_catalogue_item,
  DROP CONSTRAINT bookings_package_id_fkey,
  ALTER COLUMN service_id SET NOT NULL;
ALTER TABLE packages DROP COLUMN policy_en, DROP COLUMN policy_ar,
  DROP COLUMN quote_transport_mode, DROP COLUMN quote_stallion_fee_required,
  ALTER COLUMN legacy_service_id SET NOT NULL;
ALTER TABLE packages RENAME COLUMN legacy_service_id TO service_id;
ALTER TABLE bookings ADD FOREIGN KEY (service_id, package_id) REFERENCES packages(service_id, id);
