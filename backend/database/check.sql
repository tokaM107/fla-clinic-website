-- Run immediately after the initial migration in a fresh disposable database.
BEGIN;
INSERT INTO users(auth_identity_id, display_name) VALUES ('test1','Test'), ('test2','Staff');
INSERT INTO user_roles VALUES (1,'customer'), (2,'staff');
INSERT INTO horses(ownership,owner_id,name_ar,horse_type)
VALUES ('customer',1,'فرس','mare'), ('clinic',NULL,'فحل','stallion');
INSERT INTO services(name_ar,name_en,booking_method)
VALUES ('تلقيح','Breeding','breeding'), ('فحص','Exam','appointment');
INSERT INTO packages(service_id,name_ar,name_en,price) VALUES (1,'باقة','Package',150);
INSERT INTO bookings(customer_id,service_id,package_id,booking_method,booked_total)
SELECT 1,service_id,id,'breeding',price FROM packages;
INSERT INTO bookings(customer_id,service_id,booking_method) VALUES (1,1,'breeding');

INSERT INTO booking_horses VALUES (1,1,'mare'),(1,2,'stallion'),(2,2,'stallion');
DO $$
BEGIN
    -- The same stallion may be linked to multiple bookings. This schema fixture
    -- has no breeding-time interval, so it tests reuse, not temporal overlap.
    IF (SELECT count(*) FROM booking_horses
        WHERE horse_id = 2 AND booking_id IN (1,2)) <> 2 THEN
        RAISE EXCEPTION 'Stallion reuse across bookings must remain allowed';
    END IF;
END $$;
UPDATE packages SET price = 200;
INSERT INTO appointment_slots(starts_at,ends_at) VALUES (now(),now()+interval '15 minutes');
INSERT INTO bookings(customer_id,service_id,booking_method,slot_id) VALUES (1,2,'appointment',1);
DO $$
BEGIN
    IF (SELECT booked_total FROM bookings WHERE id=1) IS DISTINCT FROM 150 THEN
        RAISE EXCEPTION 'Price snapshot lost';
    END IF;
    BEGIN
        UPDATE horses SET published=true, owner_consent_at=now() WHERE id=1;
        RAISE EXCEPTION 'Unapproved publication';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE bookings SET customer_id=2 WHERE id=1;
        RAISE EXCEPTION 'Staff-only account booked';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN
        UPDATE bookings SET package_id=1 WHERE service_id=2;
        RAISE EXCEPTION 'Cross-service package';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN
        INSERT INTO bookings(customer_id,service_id,booking_method,slot_id) VALUES (1,2,'appointment',1);
        RAISE EXCEPTION 'Double reservation';
    EXCEPTION WHEN unique_violation THEN NULL; END;
    BEGIN
        INSERT INTO bookings(customer_id,service_id,booking_method) VALUES (1,1,'flexible');
        RAISE EXCEPTION 'Missing flexible dates';
    EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
ROLLBACK;
