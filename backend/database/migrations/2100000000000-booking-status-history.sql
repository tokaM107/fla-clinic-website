-- Up Migration
CREATE TABLE booking_status_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  booking_id bigint NOT NULL REFERENCES bookings ON DELETE CASCADE,
  actor_id bigint NOT NULL REFERENCES users,
  from_status text NOT NULL CHECK (from_status IN ('requested', 'confirmed', 'rejected', 'cancelled')),
  to_status text NOT NULL CHECK (to_status IN ('requested', 'confirmed', 'rejected', 'cancelled')),
  changed_at timestamptz NOT NULL DEFAULT now(),
  CHECK (from_status <> to_status)
);
CREATE INDEX booking_status_history_booking ON booking_status_history(booking_id, changed_at DESC);

-- Down Migration
DROP TABLE booking_status_history;
