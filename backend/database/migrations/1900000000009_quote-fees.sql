-- Up Migration
ALTER TABLE services
  ADD COLUMN quote_stallion_fee_required boolean NOT NULL DEFAULT false,
  ADD COLUMN quote_transport_mode text NOT NULL DEFAULT 'none'
    CHECK (quote_transport_mode IN ('none', 'optional', 'required'));

CREATE TABLE service_horse_fees (
  service_id bigint NOT NULL REFERENCES services(id),
  horse_id bigint NOT NULL REFERENCES horses(id),
  amount numeric(12,2) NOT NULL CHECK (amount >= 0 AND amount <> 'NaN'::numeric),
  currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  PRIMARY KEY (service_id, horse_id)
);

CREATE TABLE service_transport_fees (
  service_id bigint NOT NULL REFERENCES services(id),
  region_code text NOT NULL CHECK (length(region_code) <= 60 AND region_code ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  amount numeric(12,2) NOT NULL CHECK (amount >= 0 AND amount <> 'NaN'::numeric),
  currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  PRIMARY KEY (service_id, region_code)
);

-- Down Migration
DROP TABLE service_transport_fees;
DROP TABLE service_horse_fees;
ALTER TABLE services DROP COLUMN quote_transport_mode, DROP COLUMN quote_stallion_fee_required;
