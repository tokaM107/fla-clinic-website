# Booking and customer account behavior

[Website structure](WEBSITE-STRUCTURE.md) · [Public pages](STITCH-PUBLIC-PAGES.md) · [Administration](STITCH-ADMIN-PAGES.md)

This document develops the Stitch booking and account screens into behavior guidance. The [SRS](../SRS/SRS.md) and [clinic catalogue update](../SRS/Clinic%20Service%20Catalogue%20Update%20-%202026-12-25.md) control service rules and payment timing. Example records, prices, and statuses in the design are illustrative.

## Shared customer rules

Booking, horse, payment, invoice, tracking, and notification records must be limited to the signed-in customer who owns them. A direct URL is subject to the same ownership check as list navigation. The account's main areas are Dashboard, My Horses, My Bookings, and Profile. Detail drawers on desktop can become full-screen sheets on mobile, but important records keep deep links and browser history. Every interactive flow needs Arabic RTL and English LTR text, keyboard navigation, readable validation, loading, empty, success, and failure states.

Booking status, payment status, and service-tracking status are distinct. A payment may fail while a request still exists; a booking may wait for clinic approval without a payable amount; tracking begins and advances according to the service. The customer should always see the relevant next action and a clear reference for contacting the clinic.

## Login `/login`

The form asks for email and password and provides show/hide password, remember-me, password recovery, and registration. Validate required fields before submission and prevent repeated submits while a request is in progress. Incorrect credentials show a clear but non-revealing error; service failure offers retry. A successful login opens the account or the protected action that led here, retaining selected service, package, horse, and preferred language where safe. The remember-me control affects the permitted session duration only; it does not expose credentials.

## Registration `/register`

Collect full name, email, mobile, password, confirmation, and explicit Terms/Privacy consent. Check field formats, password confirmation, and consent before creating the account. Show correction near each invalid field. A duplicate account and a server error need distinct, usable outcomes without exposing sensitive account information. After success, explain whether verification is needed and lead to the account or original booking action. Verification and password policy remain subject to project approval.

## Password recovery `/password-recovery`

The user requests reset instructions using an email address. The screen then shows a neutral receipt state, an expired or invalid-link state with a new-request action, a new-password form, and completion. Validate password and confirmation, expire reset tokens, and allow recovery without losing the chosen language. Do not disclose account existence in the request response.

## Booking and request entry `/booking`

The [website structure](WEBSITE-STRUCTURE.md) uses `/booking` as the intended entry; this route is not implemented yet. Public and account links should use `/booking` when the page is built. The design begins with an ultrasound appointment example; the actual flow is driven by the selected service or package.

### 1. Preserve context and require sign-in

A CTA from a service, package, or horse profile opens booking with that choice carried forward. If the visitor is a guest, send them through login/registration and restore the selection afterward. Do not save or process a booking until a signed-in customer is identified.

### 2. Select the horse and collect applicable details

Offer only the customer's registered horses and a route to register a new one. Show service-specific fields for attendance, location, transport, semen method, donor/recipient information, files, or other approved requirements. Hide irrelevant steps, especially transport-only fields when transport is not requested. Validate required data before moving on or saving. A customer cannot use this flow to edit an existing horse record directly; corrections go through the reviewed request process.

### 3. Select time or requested period

Direct appointment services use clinic-configured availability. Consultation slots are 15 minutes within approved consultation hours. Other appointment durations require confirmation. Flexible boarding, storage, or teasing requests collect dates and duration rather than pretending to reserve a fixed slot. Reviewed requests can collect a preferred period but must state that the clinic will confirm it. Existing stallion bookings do not block overlap. Do not invent a mare conflict rule or a general daily service-capacity cap.

### 4. Review the request

Before submission, show service/package, selected horse, timing, location, applicable options, approved price or pending quote, terms, and contact details. Let the customer return to correct each section. The price captured for a confirmed booking must remain unchanged if catalogue prices later change. Unresolved costs must be labelled as pending clinic confirmation, not presented as final.

### 5. Submit or pay

For a directly payable service, hand card/payment details to the selected external gateway and show its result. For clinic-reviewed packages or services, create a pending request and wait for clinic review before collecting payment. An external installment provider determines eligibility and collects installments; the website does not manage them. Never store card data. Payment, booking, and tracking status update independently.

### 6. Result and recovery

On success, show a booking/request reference, current status, expected next step, and link to My Bookings. Invalid data points to the fields to fix. Payment failure keeps the booking context and offers a safe retry or alternate approved method. Rejection or unavailability explains the result and a contact/resubmit path without implying automatic confirmation. The generic seven-step progress control in Stitch is illustrative; display only steps applicable to the current service.

## Customer dashboard `/account`

The dashboard answers what is next for the customer. Upcoming appointments show date, service, horse, and booking status; active services show the latest customer-visible text update; payment alerts distinguish due, pending, failed, and paid states; My Horses shows private/publication status; recent notifications link to their records. Quick actions start horse registration or a new booking. An empty account should explain how to begin. Error states retry the affected data without hiding the rest of the dashboard. The notification panel can mark items read, but WhatsApp remains the primary communication channel.

Booking and horse cards open a detail drawer or mobile sheet, with a deep link for direct access. The drawer is a view of the same protected record used by its full route.

## My Horses `/account/horses`

### Register and find horses

The page contains a private horse register with search by approved identifying fields and filters for private, published, and pending-review records. Registration gathers bilingual identity where supplied, basic horse information, ownership, and any required supporting data. Validate before saving and make the newly registered record available for service selection once permitted.

### Manage changes and publication

A customer may inspect a horse's private record and submit a change request; they cannot directly edit registered horse details. A separate public-listing request includes owner consent and goes to clinic review. A public-detail update also goes to review, leaving the published version unchanged until approval. Rejected requests show the result and preserve the current record. Clinic-owned catalogue horses are managed separately from customer-registered horses. The prototype's edit affordances must follow these rules.

### Horse detail

The detail view shows the customer's registration facts, publication state, outstanding requests, and related bookings. Public media, names, and facts appear on catalogue pages only after consent and approval. Private details remain available to the owning customer and authorized staff.

## My Bookings `/account/bookings`

The list offers all, upcoming, under-review, active, completed, cancelled, and rejected views. Each row identifies the service, horse, requested or confirmed time, and separate booking/payment status. Opening a record reveals summary, tracking, payment/invoice, and communication tabs. Filtering changes the visible list without changing underlying status. An empty filter offers a way back to all bookings; loading failure offers retry.

### Booking detail and tracking

The summary shows submitted and clinic-confirmed details, original booked price, location, and current next step. Tracking is a text-only timeline of applicable approved stages; staff may choose predefined status text or enter text. Do not show optional transport stages for unrelated services or staff-only clinical notes. Customer communication shows relevant WhatsApp/in-account notices and contact routes.

### Payment, invoice, cancellation

The payment tab shows provider result and any invoice/receipt reference without card data. A due amount leads to the configured external provider; a failed payment offers retry when allowed. Cancellation or rescheduling actions appear only when clinic policy and booking state permit them. The Stitch confirmation dialog establishes the interaction pattern, not a universal cancellation right. Show the result clearly and keep the record in booking history.

## Profile `/account/profile`

The profile allows the customer to view and request changes to name, email, mobile, preferred language, and address/stable location. Edit mode supports save/cancel and field validation. Language selection updates the interface and persists for later visits. Communication preferences distinguish the primary WhatsApp channel from optional email or in-account notifications. Password/security actions require the appropriate verification flow. Sensitive changes should be confirmed before the old contact method is discarded, subject to the approved account policy.
