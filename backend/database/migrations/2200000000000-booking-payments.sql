-- Up Migration
ALTER TABLE bookings
  ADD COLUMN booked_amount_halalas bigint CHECK (booked_amount_halalas >= 0),
  ADD COLUMN currency_code char(3) NOT NULL DEFAULT 'SAR'
    CHECK (currency_code = 'SAR'),
  ADD COLUMN requires_staff_payment_review boolean NOT NULL DEFAULT false,
  ADD COLUMN clinic_approved_at timestamptz;

UPDATE bookings
SET booked_amount_halalas = round(booked_total * 100)::bigint
WHERE booked_total IS NOT NULL;

DROP INDEX IF EXISTS one_active_reservation;

CREATE TABLE payment_attempts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  booking_id bigint NOT NULL REFERENCES bookings ON DELETE CASCADE,
  customer_id bigint NOT NULL REFERENCES users,
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 8 AND 120),
  provider_code text NOT NULL,
  provider_reference text,
  amount_halalas bigint NOT NULL CHECK (amount_halalas > 0),
  currency_code char(3) NOT NULL CHECK (currency_code = 'SAR'),
  status text NOT NULL CHECK (status IN
    ('pending', 'paid', 'failed', 'abandoned', 'verification_failed', 'paid_review_required')),
  hold_expires_at timestamptz,
  failure_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (booking_id, idempotency_key),
  UNIQUE (provider_code, provider_reference)
);
CREATE UNIQUE INDEX one_pending_payment_attempt_per_booking
  ON payment_attempts(booking_id) WHERE status = 'pending';
CREATE INDEX payment_attempts_booking_history
  ON payment_attempts(booking_id, created_at DESC);

CREATE TABLE appointment_slot_reservations (
  slot_id bigint PRIMARY KEY REFERENCES appointment_slots ON DELETE CASCADE,
  booking_id bigint NOT NULL UNIQUE REFERENCES bookings ON DELETE CASCADE,
  payment_attempt_id bigint UNIQUE REFERENCES payment_attempts ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('held', 'confirmed')),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'held' AND payment_attempt_id IS NOT NULL AND expires_at IS NOT NULL)
      OR (status = 'confirmed' AND expires_at IS NULL))
);

INSERT INTO appointment_slot_reservations(slot_id, booking_id, status)
SELECT slot_id, id, 'confirmed'
FROM bookings
WHERE slot_id IS NOT NULL AND status = 'confirmed'
ON CONFLICT (slot_id) DO NOTHING;

CREATE TABLE payment_webhook_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  provider_code text NOT NULL,
  event_id text NOT NULL CHECK (length(event_id) BETWEEN 1 AND 200),
  payment_attempt_id bigint REFERENCES payment_attempts ON DELETE SET NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  outcome text NOT NULL DEFAULT 'received' CHECK (outcome IN
    ('received', 'processed', 'duplicate', 'verification_failed', 'late_payment')),
  UNIQUE (provider_code, event_id)
);

CREATE TABLE invoice_records (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  booking_id bigint NOT NULL REFERENCES bookings ON DELETE CASCADE,
  payment_attempt_id bigint NOT NULL UNIQUE REFERENCES payment_attempts ON DELETE CASCADE,
  provider_code text NOT NULL,
  provider_reference text NOT NULL,
  label text NOT NULL,
  is_test boolean NOT NULL DEFAULT false,
  is_tax_invoice boolean NOT NULL DEFAULT false,
  status text NOT NULL CHECK (status IN ('requested', 'issued', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider_code, provider_reference)
);

ALTER TABLE booking_status_history
  ALTER COLUMN actor_id DROP NOT NULL,
  ADD COLUMN actor_kind text NOT NULL DEFAULT 'user'
    CHECK (actor_kind IN ('user', 'payment_provider'));

-- Down Migration
DROP TABLE invoice_records;
DROP TABLE payment_webhook_events;
DROP TABLE appointment_slot_reservations;
DROP TABLE payment_attempts;
CREATE UNIQUE INDEX one_active_reservation ON bookings(slot_id)
  WHERE slot_id IS NOT NULL AND status NOT IN ('cancelled', 'rejected');
ALTER TABLE bookings
  DROP COLUMN clinic_approved_at,
  DROP COLUMN requires_staff_payment_review,
  DROP COLUMN currency_code,
  DROP COLUMN booked_amount_halalas;
ALTER TABLE booking_status_history
  DROP COLUMN actor_kind,
  ALTER COLUMN actor_id SET NOT NULL;
