-- Up Migration
ALTER TABLE bookings
    ADD CONSTRAINT bookings_status_check
    CHECK (status IN ('requested', 'confirmed', 'rejected', 'cancelled'));

-- Down Migration
ALTER TABLE bookings DROP CONSTRAINT bookings_status_check;
