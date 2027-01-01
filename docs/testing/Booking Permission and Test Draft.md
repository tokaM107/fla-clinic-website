# Booking Permission and Test Draft

**Owner:** Alaa  
**Task:** Day 2 — 15 December 2026.  
**Status:** Test design; most API cases are pending implementation.

This draft follows the [SRS](../SRS/SRS.md), [Open Questions](../Open%20Questions.md), [15 December meeting minutes](../MOMs/FLA_Clinic_Meeting_Minutes_15-12-2026.md), and [booking API draft](../api/Booking%20API%20Draft.md). Tests use fictional records only. They do not decide any unresolved clinic workflow.

## Permission model under test

The SRS identifies visitor, customer, clinic staff, and system administrator categories. It also requires three administrative permission levels, with the exact levels and permissions to be defined by the project team (FR-A12; OQ-06). Until that project decision is made, keep administrative role names and fine-grained grants configurable; do not create or assume three named roles in tests.

| Actor | Allowed behavior to verify | Denied behavior to verify |
| --- | --- | --- |
| Visitor (unauthenticated) | Read public, published catalogue data. | Create a booking; read customer, unpublished, or staff-only records. |
| Customer | Read and update their own account fields; read their own horses/bookings/payments; submit a booking as themselves; submit horse-detail change requests. | Create a booking without sign-in; read another customer's private records; directly edit a registered horse; publish a customer horse without clinic approval; access staff-only notes. |
| Clinic staff | Access assigned dashboard actions for bookings and service updates, subject to configured permissions. | Perform an action outside their assigned permissions; view unrelated private records where not permitted. Exact grants await the project permission design. |
| System administrator | Manage dashboard areas and users/roles as allowed by the system-admin category. | Bypass validation, ownership, or audit requirements. |

Public horse visibility must respect ownership and publication approval: clinic catalogue horses can be public when published; customer horses must not become public until clinic approval and owner consent are recorded (SRS FR-A04, NFR-09). A public service response may include published services that are not bookable, but a visitor/customer cannot submit a booking for a non-bookable service.

## Permission test cases

These cases become API/controller tests once authentication, authorization, and booking routes exist. Expected HTTP status codes and response body details are intentionally not fixed here; the API error contract remains to be agreed. Each denial should avoid leaking whether another customer's record exists.

| ID | Setup and action | Expected result | Basis |
| --- | --- | --- | --- |
| PERM-01 | No authenticated identity; submit a booking. | Denied; no booking row is created. | SRS FR-B01 |
| PERM-02 | Authenticated customer submits a valid booking without a customer ID in the body. | Booking is associated with the authenticated customer. | SRS FR-B01; API draft |
| PERM-03 | Customer A submits a body containing Customer B's ID or attempts to override the session identity. | Reject or ignore the override; any created booking belongs only to A. | SRS TC-B05; security boundary in API draft |
| PERM-04 | Customer A requests Customer B's booking, payment, horse, or account record. | Denied without private-data disclosure. | SRS FR-C01–FR-C06; NFR-04 |
| PERM-05 | Customer A selects their own registered horse for a service that accepts it. | Allowed after service-specific validation. | SRS FR-C02, FR-B04 |
| PERM-06 | Customer A selects Customer B's private horse. | Denied; no booking is saved. | SRS FR-B04; privacy and ownership rules |
| PERM-07 | Customer submits a direct horse-record edit or makes a customer horse public without review. | Direct edit/publication is denied; the supported path is an update/listing request for review. | SRS FR-C09, FR-A04 |
| PERM-08 | Visitor requests a private/unpublished customer horse or staff-only booking data. | Not returned. | SRS NFR-04, NFR-09 |
| PERM-09 | Staff role without the configured booking permission tries to confirm/reject/reschedule/cancel a booking or update tracking. | Denied and recorded according to the eventual audit design. | SRS FR-A05, FR-A06, FR-T02; OQ-06 |
| PERM-10 | Staff with the relevant configured permission performs an allowed booking/status action. | Allowed; customer-visible updates remain text-only and staff-only notes remain private. | SRS FR-A05, FR-A06, FR-T02, FR-T05 |
| PERM-11 | System administrator performs a permitted user/role management action. | Allowed and attributed to that administrator. | SRS FR-A12; OQ-06 |
| PERM-12 | Any role requests an action outside its configured permissions. | Denied regardless of UI visibility; API authorization is authoritative. | SRS TC-B05, TC-B06; NFR-04 |

## Booking behavior test cases

| ID | Setup and action | Expected result | Basis |
| --- | --- | --- | --- |
| BOOK-01 | Signed-in customer submits a valid request for a published, bookable service. | Request is validated, saved, and made available for staff follow-up; response communicates whether it awaits review or is confirmed. | SRS FR-B01–FR-B04 |
| BOOK-02 | Submit an unknown, unpublished, or non-bookable service ID. | Validation failure; no booking is saved. | SRS FR-S01, FR-B04 |
| BOOK-03 | Submit a package belonging to another service. | Validation failure; no booking is saved. | SRS FR-B04; current database composite FK |
| BOOK-04 | Submit a clinic-configured 15-minute appointment slot within the service's working hours while it is available. | Accept once; the selected slot is tied to the booking. | SRS FR-B06 |
| BOOK-05 | Submit an unavailable, already reserved, malformed, or out-of-hours appointment slot. | Do not book the slot; return a clear validation/availability error. | SRS FR-B02, FR-B04, FR-B06 |
| BOOK-06 | Submit a boarding or teasing request with a flexible start date and positive duration, with no fixed slot. | Accept as a flexible request; do not apply appointment-slot collision rules. | SRS FR-B07 |
| BOOK-07 | Submit a flexible request without its required date or duration. | Validation failure; no booking is saved. | SRS FR-B04, FR-B07 |
| BOOK-08 | Submit a breeding request with the relevant mare, stallion, or both for that service. | Validate the service-specific horse requirements; route to clinic confirmation when required. | SRS FR-B11; service mapping remains open (OQ-03, OQ-04) |
| BOOK-09 | Create two bookings for different mares that use the same stallion at overlapping times. | Both bookings are allowed. A shared stallion alone is not an availability conflict. | SRS FR-B08; meeting minutes §2 |
| BOOK-10 | Create overlapping bookings that share a mare. | **Blocked from pass/fail assertion.** Preserve a test placeholder until clinic operations defines which cases conflict; do not introduce an assumed constraint. | SRS FR-B09; OQ-01 |
| BOOK-11 | Create valid bookings whose count exceeds an arbitrary per-day threshold, with no approved service-specific rule. | Do not reject due to a general daily capacity limit. | SRS FR-B10 |
| BOOK-12 | Submit a transport/field-service request without its required horse, location, or service details. | Validation failure; conditional requirements must follow the confirmed service configuration. | SRS FR-B05, FR-B12; OQ-04 |
| BOOK-13 | Change a service/package catalogue price after a booking with a confirmed amount has been saved. | Existing booking retains its saved amount; new requests use current trusted pricing. | SRS pricing rules; current schema `booked_total` |
| BOOK-14 | A request-based service is submitted before clinic arrangements and costs are confirmed. | Save for staff review; do not imply final schedule/cost or require premature payment. | SRS FR-B12, FR-PY06 |
| BOOK-15 | Exercise booking, payment, and tracking status changes independently. | A change in one state does not silently overwrite another state. | SRS FR-PY05; platform data rules |

## Existing database coverage and limitation

`backend/database/check.sql` uses fictional users, horses, services, and bookings. It already inserts the same stallion link into two different bookings. A regression assertion now checks that both links remain present. This verifies repeated stallion use is allowed by the current database model.

The current schema does not persist a time interval for breeding-method bookings, so this database test cannot establish that two breeding bookings overlap in time. BOOK-09 is the required future API/domain test once the booking model carries the relevant schedule. Do not describe the current SQL assertion as proof of temporal overlap.

Current booking-service tests additionally verify that unavailable or non-future appointment slots fail, concurrent slot uniqueness errors become a clear conflict, unavailable services and mismatched packages are rejected, private/unpublished or differently owned horses cannot be booked, submitted horse roles match the selected record, flexible requests do not reserve appointment slots, and the same stallion can be referenced by multiple breeding bookings. The repeated-stallion unit test proves the booking service adds no horse-conflict check; it does not prove a timed overlap because the current breeding request has no time interval. Tests for service-to-slot association, clinic working hours, clinic-approved service horse requirements, accepted quote snapshots, and real gateway callbacks remain pending their API/configuration dependencies.

The same SQL check verifies that a staff-only account cannot be inserted as a booking customer and that a duplicate appointment slot cannot be reserved. These are database integrity checks, not substitutes for authenticated API authorization. The backend now has first-party registration/sign-in, database-backed sessions, public horse reads, customer-owned horse/booking reads, staff booking reads, and a provisional booking creation route. The automated tests cover these implemented paths. The exact three administrative permission tiers, password recovery flow, service-specific horse requirements, and temporal overlap assertion for breeding remain open or deferred.

## How to run the executable database check

From `backend/`, with the configured local PostgreSQL service available and the Node dependencies installed:

```sh
npm run test:db
```

The script creates a uniquely named temporary local database, runs the initial schema and all pending migrations, runs `database/check.sql`, then drops that temporary database. It expects a local PostgreSQL host (`localhost`, `127.0.0.1`, or `::1`) and a role that can create databases. It does not use production data. Run `npm test` for unit/controller and HTTP-level authorization tests, `npm run build` for Nest compilation, and `npm run test:db` for schema/migration checks. Seed only fictional records and test two separate customer sessions for ownership isolation.
