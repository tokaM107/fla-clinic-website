-- Up Migration
CREATE TABLE users (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    auth_identity_id text NOT NULL UNIQUE,
    display_name text NOT NULL,
    phone text,
    email text,
    language text CHECK (language IN ('ar','en'))
);

CREATE TABLE user_roles (
    user_id bigint REFERENCES users,
    role_code text,
    PRIMARY KEY (user_id, role_code)
);

CREATE TABLE horses (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ownership text NOT NULL CHECK (ownership IN ('clinic','customer')),
    owner_id bigint,
    owner_role text GENERATED ALWAYS AS ('customer'::text) STORED,
    FOREIGN KEY (owner_id, owner_role) REFERENCES user_roles,
    CHECK ((ownership = 'customer') = (owner_id IS NOT NULL)),
    name_ar text,
    name_en text,
    CHECK (coalesce(nullif(trim(name_ar),''), nullif(trim(name_en),'')) IS NOT NULL),
    horse_type text NOT NULL,
    breed text,
    color text,
    birth_date date,
    sire_id bigint REFERENCES horses,
    dam_id bigint REFERENCES horses,
    owner_consent_at timestamptz,
    approved_by bigint REFERENCES users,
    published boolean NOT NULL DEFAULT false,
    CHECK (NOT published OR (owner_consent_at IS NOT NULL
           AND (ownership = 'clinic' OR approved_by IS NOT NULL)))
);

CREATE TABLE services (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name_ar text NOT NULL,
    name_en text NOT NULL,
    description_ar text,
    description_en text,
    category_code text,
    booking_method text,
    published boolean NOT NULL DEFAULT false,
    bookable boolean NOT NULL DEFAULT false,
    CHECK (NOT bookable OR booking_method IS NOT NULL),
    base_price numeric(12,2) CHECK (base_price >= 0)
);

CREATE TABLE packages (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    service_id bigint NOT NULL REFERENCES services,
    name_ar text NOT NULL,
    name_en text NOT NULL,
    price numeric(12,2) CHECK (price >= 0),
    UNIQUE (service_id, id)
);

-- Each row represents one reservable occurrence generated from clinic availability.
CREATE TABLE appointment_slots (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    CHECK (ends_at = starts_at + interval '15 minutes'),
    is_open boolean NOT NULL DEFAULT true
);

CREATE TABLE bookings (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id bigint NOT NULL,
    customer_role text GENERATED ALWAYS AS ('customer'::text) STORED,
    FOREIGN KEY (customer_id, customer_role) REFERENCES user_roles,
    service_id bigint NOT NULL REFERENCES services,
    package_id bigint,
    FOREIGN KEY (service_id, package_id) REFERENCES packages(service_id, id),
    booking_method text NOT NULL,
    slot_id bigint REFERENCES appointment_slots,
    CHECK ((booking_method = 'appointment') = (slot_id IS NOT NULL)),
    requested_date date,
    requested_duration interval CHECK (requested_duration > interval '0'),
    CHECK (booking_method <> 'flexible' OR
           (requested_date IS NOT NULL AND requested_duration IS NOT NULL)),
    location text,
    request_details text,
    booked_total numeric(12,2) CHECK (booked_total >= 0),
    status text NOT NULL DEFAULT 'requested',
    payment_status text CHECK (payment_status IN
        ('pending','partially_paid','paid','failed','refunded')),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX one_active_reservation ON bookings(slot_id)
    WHERE slot_id IS NOT NULL AND status NOT IN ('cancelled','rejected');
CREATE INDEX customer_history ON bookings(customer_id, created_at DESC);

CREATE TABLE booking_horses (
    booking_id bigint REFERENCES bookings,
    horse_id bigint REFERENCES horses,
    participation_role text NOT NULL,
    PRIMARY KEY (booking_id, horse_id)
);
CREATE INDEX horse_history ON booking_horses(horse_id);

-- Customer-visible timeline only.
CREATE TABLE tracking_updates (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id bigint NOT NULL REFERENCES bookings,
    author_id bigint NOT NULL REFERENCES users,
    status_text text NOT NULL,
    notes text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Down Migration
DO $$ BEGIN
  RAISE EXCEPTION 'The initial clinic schema cannot be rolled back automatically';
END $$;
