-- Up Migration
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS payment_hold_expires_at timestamptz;

-- Down Migration
ALTER TABLE bookings
  DROP COLUMN IF EXISTS payment_hold_expires_at;
