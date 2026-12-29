# Clinic FLA booking system

For request fields and fictional payload examples, see the [booking API draft](../api/Booking%20API%20Draft.md).
For proposed role and booking checks, see the [booking permission and test draft](../testing/Booking%20Permission%20and%20Test%20Draft.md).

Review draft for the first backend task in the [delivery plan](../plan/FLA%20Clinic%20-%20One-Month%20Delivery%20Plan.md). See [SRS §§3.3–3.10](../SRS/SRS.md) and the [platform overview](Platform%20Design.md). Open this file in a Mermaid-enabled Markdown preview.

## 1. Draw the system boundary

A visitor can browse without an account. Only NestJS accesses PostgreSQL. Provider choices and hosting remain open.

```mermaid
flowchart LR
    Visitor --> Public
    Customer --> Public
    Customer --> Account
    Staff[Clinic staff and administrators] --> Dashboard
    subgraph Web["Next.js · Arabic RTL and English LTR"]
        Public[Public catalogue]
        Account[Customer account and booking]
        Dashboard[Dashboard]
    end
    subgraph API["NestJS"]
        Read[Public catalogue queries]
        Guard[Session and permission checks]
        Write[Booking and availability validation]
        Manage[Catalogue and tracking management]
    end
    Public -->|HTTPS| Read
    Account -->|HTTPS| Guard
    Dashboard -->|HTTPS| Guard
    Guard --> Write
    Guard --> Manage
    Read -->|Published fields only| DB[(PostgreSQL)]
    Write --> DB
    Manage --> DB
    Write --> Pay[External payment gateway]
    Pay --> Install[External installment provider]
    Manage --> Notify[WhatsApp notifications]
    Write --> Notify
```

## 2. Translate the relationships into tables

[Platform Design §5](Platform%20Design.md) shows one horse per booking. FR-B01 and FR-B11 allow multiple horses or none when irrelevant. This draft follows the SRS. Each row in booking_horses records the part one horse plays in one booking.

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : holds
    USERS o|--o{ HORSES : owns
    USERS o|--o{ HORSES : publishes
    USERS ||--o{ BOOKINGS : requests
    SERVICES o|--o{ BOOKINGS : selected_for
    PACKAGES o|--o{ BOOKINGS : selected_for
    APPOINTMENT_SLOTS o|--o{ BOOKINGS : reserved_in
    BOOKINGS ||--o{ BOOKING_HORSES : includes
    HORSES ||--o{ BOOKING_HORSES : participates_in
    BOOKINGS ||--o{ TRACKING_UPDATES : receives
    USERS ||--o{ TRACKING_UPDATES : writes
```

The owner and publisher are independent. A clinic horse has no customer owner. For a customer horse, `owner_id` identifies the owner. After owner consent, authorized staff approve and publish in one action that sets `published_by`, `published_at` and `published` without changing ownership.

For example, booking 1 has two links, one to mare 1 and one to stallion 2. Booking 2 can also reference stallion 2. Neither horse nor calendar day has a uniqueness constraint. Mare conflicts remain undecided.

## 3. Try the model

With local PostgreSQL running, follow the [backend setup guide](../../backend/README.md). Run the migration checks from the repository root.

```sh
cd backend
npm run test:db
```

The test uses a disposable database for the [initial schema](../../backend/database/migrations/1700000000000_initial-schema.sql) and [constraint checks](../../backend/database/check.sql). It also verifies adoption of an existing installation and a clean install.

## 4. Walk through a booking

1. NestJS takes the customer ID from the session. Check ownership or permitted catalogue access for each horse. Keep customer edits behind administrator review and verify reviewer permissions for publication.
2. In one transaction, read either the published, bookable service or the independently published package. Derive the method, required horse roles, location and price from trusted records. Save the staff-approved amount and currency separately from live prices. Leave them unset while awaiting clinic review.
3. For appointments, lock the slot row and verify it is open, unused, and in the future. Clinic hours and service-specific slot rules still require confirmation. The draft models one reservable place per slot ID. Cancellation or rejection releases it. Flexible requests use a date and duration without a slot.
4. Insert the booking and its horse links together. Roll back on failure. Return a clear availability error if another request claimed the same slot.
5. Track booking status, payment status and customer-visible text updates independently. Keep card details with the gateway and private clinical notes outside the timeline.

The SQL is a design exercise pending flow approval. Package optionality, status transitions, slot release rules and role codes are proposals. The database alone does not enforce the API checks above. Detailed staff permissions, horse change requests, service-specific fees, payment history and invoicing are outside this core draft.
