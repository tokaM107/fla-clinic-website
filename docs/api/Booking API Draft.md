# Booking API Draft

**Owner:** Alaa  
**Task:** Day 1 — 14 December 2026, draft booking API with fictional requests and list unknown rules next to each field.  
**Status:** Working draft for review. A provisional backend implementation now supports the documented request shape, but the contract is not approved for production use. The clinic catalogue grouping and payment timing were updated on 25 December 2026; this draft must be reconciled with that update before implementation.

This draft translates the booking requirements in [SRS §3.6](../SRS/SRS.md) into a language-neutral request shape. Service names and IDs in examples are fictional. Use the [25 December clinic catalogue update](../SRS/Clinic%20Service%20Catalogue%20Update%20-%202026-12-25.md) for the current catalogue and payment timing; outstanding values and validation rules remain subject to clinic confirmation. See [Open Questions](../Open%20Questions.md) before implementing unresolved behavior.

## API boundary

- `POST /api/bookings` creates a booking request for the authenticated customer. The customer ID comes from the verified session or token, never from the request body (SRS FR-B01).
- The API loads the selected catalogue item (service or package), price, and horse records from trusted server-side data. Client-supplied prices are rejected; clinic-reviewed and flexible-duration requests have no payable amount until the clinic sets the final price and issues a payment request.
- The API validates fields that apply to the selected item. Direct appointment services require an available slot and direct payment; package, clinic-reviewed, and flexible-duration requests require clinic review before payment. The 15-minute slot length for the three direct appointment services remains to be confirmed.
- The current appointment check accepts an open, unused slot and relies on the database's 15-minute constraint. It does not verify that the slot belongs to the selected service, falls within that service's configured working hours, or is in the future. Clinic working-hour configuration and service-to-slot association are not represented in the schema, so this is only a basic reservation check and does not fully enforce FR-B06.
- The API must not impose a general capacity limit, reject overlapping bookings that share only a stallion, or invent a mare-conflict rule (SRS FR-B08–FR-B10).
- This draft does not select a payment gateway or define final booking/payment transitions. It must preserve the clinic's payment timing: no payment before clinic review for package, clinic-reviewed, or flexible-duration requests.

## Field-by-field draft

| Field | Draft requirement | Unknown rule to confirm |
| --- | --- | --- |
| `catalogueItem` | Exactly one of `serviceId` or `packageId`; package is an independent catalogue item, not a service relationship. | Final request field shape and any additional clinic-required fields. The current item groups are in the 25 December update. |
| `horses[]` | Optional list of `{ horseId, role }`; include only horses relevant to the service. Role is `mare`, `stallion`, or `other` in this draft. | Exact required horse roles per service, whether a customer-owned horse or clinic catalogue horse is eligible, and allowed roles/horse counts (OQ-04). Do not enforce mare overlap rules. |
| `schedule` | Form depends on the selected item: appointment slot, requested flexible dates/duration, or clinic-reviewed request. | Clinic hours/time zone, slot length for the three direct appointment services, and flexible duration format/bounds (OQ-02, OQ-24). |
| `location` | Conditional object for Horse Transport and any other clinic-confirmed item that needs a location. Draft shape: `{ address, regionId?, notes? }`. | Required address components, supported regions, distance calculation, and which item requires these fields (SRS FR-B05, FR-B12; OQ-04, OQ-21). |
| `details` | Optional object for additional service-specific answers. No arbitrary clinical data is defined here. | Exact service-specific questions and validation constraints require clinic workflow approval. Do not collect medical information by assumption. |
| `customerNote` | Optional customer-provided text for the clinic. | Length limit, allowed content, and whether any service needs this field. Never use it for private staff/clinical notes. |
| `paymentChoice` | Omitted in this request draft; payment follows confirmed arrangements and cost where applicable. | Gateway, currency, tax/fee rules, accepted methods, payment timing, and installment-provider selection (OQ-08). Installment eligibility belongs to the external provider. |

Server-generated fields (not accepted from the customer): booking ID, customer ID, creation time, booking status, payment status, amount/currency snapshot when confirmed, and audit metadata. The status vocabularies and transition rules need review; booking, payment, and service-tracking states remain separate.

## Fictional request examples

Examples show proposed request shapes only. IDs, dates, prices, clinic hours, and horse names are illustrative and do not represent clinic data or confirmed availability.

### Appointment-based service

```http
POST /api/bookings
Authorization: Bearer <customer-session-token>
Content-Type: application/json
```

```json
{
  "serviceId": "svc_demo_vet_exam",
  "horses": [
    { "horseId": "horse_demo_customer_01", "role": "other" }
  ],
  "schedule": {
    "kind": "appointment",
    "slotId": "slot_demo_2030-01-14T09:15"
  },
  "customerNote": "Fictional API example; please confirm the appointment."
}
```

The server must verify the slot belongs to the service's configured availability and remains available. It must not accept a customer ID, amount, currency, or payment status from the body. Slot ID format and whether slots are created/read through a separate endpoint are open API design decisions.

### Breeding request with mare and stallion

```json
{
  "serviceId": "svc_demo_natural_breeding",
  "horses": [
    { "horseId": "horse_demo_mare_02", "role": "mare" },
    { "horseId": "horse_demo_stallion_01", "role": "stallion" }
  ],
  "schedule": { "kind": "request" },
  "details": {
    "requestText": "Fictional request for clinic review."
  }
}
```

The service's confirmed workflow determines whether one or both horse roles are required and whether staff confirmation is needed. A stallion used in another overlapping booking is not, by itself, a conflict. No mare-conflict rule is applied.

### Flexible-duration request

```json
{
  "serviceId": "svc_demo_boarding",
  "horses": [
    { "horseId": "horse_demo_customer_03", "role": "other" }
  ],
  "schedule": {
    "kind": "flexible",
    "startDate": "2030-01-14",
    "duration": { "value": 3, "unit": "day" }
  }
}
```

This is a requested date and duration, not a fixed appointment reservation. Duration bounds, date semantics, and whether the customer may choose a package need confirmation. Do not reject it because of a fixed-slot conflict.

### Request-based transportation

```json
{
  "serviceId": "svc_demo_transport",
  "horses": [
    { "horseId": "horse_demo_customer_04", "role": "other" }
  ],
  "schedule": { "kind": "request" },
  "location": {
    "address": "Fictional destination, Riyadh region",
    "regionId": "region_demo_riyadh",
    "notes": "Fictional location for API review."
  },
  "details": {
    "requestText": "Fictional transport request for clinic review."
  }
}
```

The clinic reviews arrangements, schedule, and applicable costs before payment where needed. The example does not imply an agreed transport pricing or quote model.

## Draft responses

Successful creation should return `201 Created`, the server-generated booking ID, the current booking status, and a clear customer-facing next step. The final response fields and status names need approval. Do not report a booking as confirmed if the request is still awaiting clinic review.

Validation errors should identify the field and use a language-neutral error code; clients provide the Arabic or English message. Example only:

```json
{
  "statusCode": 400,
  "code": "BOOKING_VALIDATION_FAILED",
  "message": "One or more booking fields are invalid.",
  "fieldErrors": [
    {
      "field": "schedule.slotId",
      "code": "SLOT_UNAVAILABLE",
      "message": "The selected appointment slot is unavailable."
    }
  ]
}
```

Proposed error cases to review: unauthenticated customer, unknown/unbookable service, package/service mismatch, inaccessible horse, missing service-required horse/location fields, invalid schedule form, unavailable or out-of-hours appointment slot, and malformed input. Mare overlap is deliberately not an error in this draft unless the clinic supplies a rule.

## Review checklist before implementation

1. Confirm the service list, bookable services, workflow mapping, required horse roles, and service-specific fields (SRS FR-S01, FR-B01, FR-B11, FR-B12).
2. Confirm clinic hours, time zone, slot retrieval/identifier, and which services use appointment slots (FR-B06; OQ-02).
3. Confirm flexible date/duration format for storage and boarding, and clarify the operational meaning of “التشبية” (FR-B07; OQ-14).
4. Keep mare conflicts unresolved and stallion overlaps allowed unless the clinic changes the SRS in writing (FR-B08–FR-B09).
5. Confirm when costs become available, what must be snapshotted, payment timing, currency, and provider rules before defining checkout fields (FR-P01–FR-P03; OQ-08).
6. Review status transitions and API response/error contract with the frontend and clinic staff before implementation (FR-B02–FR-B04).

## How to review this draft

- Compare each proposed field and behavior with SRS FR-B01–FR-B12 and the corresponding `OQ-02`, `OQ-03`, `OQ-04`, `OQ-08`, and `OQ-14` items.
- Walk through all four fictional requests. For each, check that only applicable fields are present, no customer ID or price is trusted, and unresolved rules are called out at the field.
- Check specifically that a missing session is rejected; unavailable/out-of-hours slots cannot be booked; flexible storage/boarding requests do not use slot conflicts; overlapping stallion bookings are permitted; mare conflict behavior is not assumed; clinic-reviewed requests collect relevant horse and location details; package and flexible requests do not accept payment before clinic review; and no general daily capacity limit is introduced.
- The implementation creates requests with unset amount and payment status. Appointment slot selection rejects past, closed, and active slots. Clinic hours and service-specific slot association await approval. Location is required for services configured to collect it.

## Staff review and finance references

- `PATCH /api/staff/bookings/:id/review` accepts `{"decision":"approve","amount":"1500.00","currency":"SAR"}` or `{"decision":"reject"}` for an unreviewed clinic-reviewed request. Approval records the price, currency, reviewer, and time. It opens a pending payment request in the database. The booking stays requested until verified payment, and a later catalogue edit cannot change the saved amount. A concurrent or repeated decision is rejected.
- `PATCH /api/staff/bookings/:id/references` records `paymentReference` and `invoiceReference` on a booking with a recorded amount and payment status. These are reconciliation references. They do not create an invoice, transmit a payment request, or certify payment.
