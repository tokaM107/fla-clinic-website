-- Up Migration
ALTER TABLE services ADD COLUMN booking_location_required boolean NOT NULL DEFAULT false;
UPDATE services SET booking_location_required = true WHERE slug = 'horse-transport';

ALTER TABLE bookings
  ADD COLUMN reviewed_at timestamptz,
  ADD COLUMN reviewed_by bigint REFERENCES users(id),
  ADD COLUMN booked_currency text CHECK (booked_currency ~ '^[A-Z]{3}$'),
  ADD COLUMN payment_reference text,
  ADD COLUMN invoice_reference text,
  ADD CONSTRAINT bookings_review_actor CHECK ((reviewed_at IS NULL) = (reviewed_by IS NULL)),
  ADD CONSTRAINT bookings_currency_requires_amount CHECK (booked_currency IS NULL OR booked_total IS NOT NULL);

-- Down Migration
DO $$
BEGIN
  IF EXISTS (SELECT FROM bookings WHERE reviewed_at IS NOT NULL OR booked_currency IS NOT NULL
    OR payment_reference IS NOT NULL OR invoice_reference IS NOT NULL)
  THEN
    RAISE EXCEPTION 'Rollback would discard booking review or finance records';
  END IF;
END $$;
ALTER TABLE bookings DROP CONSTRAINT bookings_review_actor, DROP CONSTRAINT bookings_currency_requires_amount,
  DROP COLUMN reviewed_at, DROP COLUMN reviewed_by, DROP COLUMN booked_currency,
  DROP COLUMN payment_reference, DROP COLUMN invoice_reference;
ALTER TABLE services DROP COLUMN booking_location_required;
