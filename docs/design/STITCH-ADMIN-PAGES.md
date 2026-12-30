# Administration page behavior

[Website structure](WEBSITE-STRUCTURE.md) · [Public pages](STITCH-PUBLIC-PAGES.md) · [Booking and account](STITCH-BOOKING-ACCOUNT.md)

This document develops the administration designs into operational behavior guidance. The [SRS](../SRS/SRS.md) controls scope and permissions. Routes follow the repository's `/staff` area; some are implemented page files and others remain planned. The project team defines the three actual administrative permission levels; names and access examples in the designs are illustrative.

## Shared administration behavior

The administration shell groups overview, operations, horses/services, content, communication, and system settings. Search can locate booking, customer, or horse records within the staff member's authorized scope. The language switch works in Arabic RTL and English LTR. Navigation items and page actions are hidden or disabled according to role, while every API independently checks authorization. Access-denied, empty, loading, failure, and retry states should be readable. Stitch's sample-data and state-preview controls are design examples, not production features. Changes that affect customers, publication, price, payment, or access should identify the actor and time in an audit trail.

## Overview `/staff`

The overview is a work queue summary. It surfaces booking requests awaiting review, upcoming appointments, active services, horse publication/update requests, recent payments, notification delivery issues, and operational reports. Each count or item opens the corresponding filtered list or record, preserving the user's context. A summary card should reflect only records the staff member may access. If one data source fails, identify that section and offer retry while keeping other sections usable. Reports must be based on actual records rather than the prototype's examples.

## Bookings `/staff/bookings`

The register supports search by booking reference, customer, and horse, plus filters for booking stage, location, service, and payment status. Staff can open a record for review, confirmation, amendment, or follow-up. The list should distinguish appointment bookings from clinic-reviewed requests and flexible-duration requests, since their next actions differ. Booking and payment filters are separate: a paid record is not automatically confirmed, and an approved request may still await payment. Empty filters offer reset; a failed load offers retry. Role scope applies to both list results and direct record links.

## Booking detail `/staff/bookings/{id}`

### Request and assignment

Show submitted service/package, horse, customer, requested time and location, service options, and validation/approval state. Staff verify completeness, assign an appropriate clinician or region, confirm or propose a time, and set the approved price where the workflow permits. The customer must be told when a proposed change needs their response. An amendment must not silently overwrite the original request. The booked price is preserved after later catalogue edits.

### Decision and communication

Available actions may include confirm, request more information, reschedule, reject, or cancel according to role and clinic policy. Each action gives a clear result and sends the approved notification through WhatsApp as the primary channel. The detail includes a communication history and lets staff initiate an appropriate follow-up. Do not infer a mare conflict rule or a general daily capacity limit. Overlapping bookings for one stallion are allowed.

### Service, notes, and money

The page links to tracking, payment, and invoice records, keeping those statuses distinct from the booking decision. Staff can add internal operational/clinical notes, but private clinical notes must never appear in the customer detail or notification. Payment reconciliation uses provider results; no card details are stored.

## Scheduling and regions `/staff/appointments`

### Working schedule and exceptions

Authorized staff configure weekly clinic hours and dated closures or exceptional hours. Availability is generated from those rules plus approved service-specific restrictions and existing appointments. Existing bookings retain their original scheduled times when a schedule rule changes; affected bookings need an explicit rescheduling process. A calendar preview lets staff inspect the resulting availability and block a whole date or a specific time with a reason.

### Appointment settings

Consultations use 15-minute slots during clinic-configured consultation hours. The design also shows default duration, spacing, advance notice, booking horizon, and service-specific durations; these should be applied only after clinic approval. Flexible boarding and teasing requests use dates/duration rather than fixed appointment slots. Do not impose a general daily capacity cap. Mare-conflict handling remains unresolved.

### Regions

The region area holds bilingual names, coverage notes, and active status for field or transport service areas. Coverage and transport calculations require clinic confirmation. Disabling a region prevents new eligible requests there but should not erase existing booking information.

## Customers `/staff/customers`

Search and filter customer or stable accounts, then open a record containing contact details, communication preferences, registered horses, related bookings, and internal notes. Staff access is limited by assigned permissions. Internal notes stay invisible to customers. Account suspension or reactivation should state the operational effect, record the actor, and avoid losing past bookings and invoices. Contact corrections follow approved verification rules.

## Service tracking `/staff/tracking`

List active service cases with customer, horse, booking, current customer-visible status, and next applicable stage. Staff may select an approved predefined status or enter a text update. The timeline is text-only and tailored to the service; optional transport stages appear only when relevant. Before publishing, distinguish a customer-visible update from a private clinical note. Publishing updates the customer timeline and triggers the approved WhatsApp notice, with an in-account notice where configured. A failed notification should be visible for staff follow-up without deleting the tracking update.

## Payments and invoices `/staff/payments`

The register filters pending, paid, partial, failed, and refunded transactions and links each to its booking and invoice. Staff can inspect provider results, reconcile a payment, and export accounting data when an approved format exists. A clinic-reviewed request becomes payable only at the approved point in its workflow. The selected external gateway handles card data; the selected installment provider determines eligibility and collects installments. Refund rules, gateway, invoice provider, tax fields, and export format remain to be confirmed. Payment edits must not rewrite the stored booking price or booking status automatically.

## Horses and pedigrees `/staff/horses`

The register searches by horse name, owner, and registration reference and filters type, publication, ownership source, and pedigree completion. Distinguish clinic-owned public catalogue horses from customer-registered private horses. Opening a horse shows its authorized details and any pending publication/update requests. A five-generation completeness indicator helps staff find missing pedigree relationships without making missing ancestry up.

## Horse detail and pedigree editor `/staff/horses/{id}`

The detail contains bilingual identity, attributes, owner/management information, photos and uploaded video files, a pedigree editor and preview, achievements, offspring/production, services/prices, and publication/availability. Staff can add or correct approved facts, attach files, order images, choose a primary image, and mark media public or internal. The pedigree links known parent records and supports at most five generations. Publication needs consent and approval, especially for customer-owned horses. Archiving removes public visibility while retaining operational history. Attached horse videos are files; external video links, embeds, and on-site players are outside the specified design.

## Horse requests `/staff/horses/requests` (planned)

The queue separates public-listing requests from changes to registered or published horse details. A reviewer sees the owner, current record, requested values, consent, and supporting material. Approval applies only the accepted changes and updates publication state; rejection leaves the existing record intact and records a reason/result for the customer. Customer edits are never applied directly. The queue supports pending, resolved, empty, and load-error states. Only authorized reviewers can decide requests.

## Services `/staff/services`

Staff manage bilingual service names, descriptions, inclusions, eligibility, required booking fields, media, availability, and publication state. The catalogue follows the clinic's updated service groups: direct appointments, clinic-reviewed requests, flexible-duration requests, and contact-only coordination. Publishing a service makes its detail available only when required content and operating rules are approved. Draft or unpublished services remain inaccessible publicly. Price and policy changes should not alter existing booking records.

## Packages and pricing `/staff/prices` (planned)

Manage the two approved breeding packages, their bilingual copy, inclusions/exclusions, applicable options, price or quote rules, media, and publication state. Staff can draft changes and publish only clinic-approved values. The package's review-before-payment flow must remain distinct from direct appointments. When a price changes, new requests use the newly approved value while confirmed bookings retain their price snapshot. Unresolved amounts remain unpublished or clearly marked for review.

## Media Library management `/staff/media`

Staff upload files, enter bilingual titles/metadata, associate an item with a horse or clinic category, set rights/consent and publication status, and select media from the shared picker for pages. Public lists use only approved published files. The Media Library remains independent from News, although a horse video may also appear on its profile and a general clinic video may appear in News. Storage limits, file sizes, access method, and horse-video presentation require confirmation before implementation.

## News and announcements `/staff/news`

Staff draft, schedule, edit, and publish clinic updates, event announcements, and auction announcements, with approved media. Scheduling holds the item privately until its publication time; unpublished items are not accessible by public URL. Auction items may explain the event and contact path but must not contain bidding or sales transactions. Educational articles and FAQs remain postponed. Revisions should preserve publication history where practical.

## Website content `/staff/content` (planned)

The page lists public pages and sections, filterable by published, draft, and missing-translation status. An editor changes Arabic and English content, previews the resulting page, saves a draft, or publishes approved copy. The clinic supplies source content; the project team translates it into English and the clinic reviews the translation. Missing required translation should be visible before publication. Content publishing must not expose private customer or horse information.

## Notifications `/staff/notifications`

The log shows recent WhatsApp and in-account notification events, their related booking or service, delivery state, and failure information. Staff can inspect issues and follow up according to the selected provider's capabilities. Sending a notification does not itself approve a booking, settle a payment, or advance tracking. WhatsApp is primary; notification provider and templates remain unconfirmed.

## Users and permissions `/staff/users`

Authorized administrators search and filter staff accounts by role and status, invite or add staff, edit assigned level, suspend/reactivate access, and initiate access reset. The form collects staff identity and work contact details. Each operation shows its result and updates effective permissions immediately according to the approved model. The three level names and exact scopes must be defined by the project team; prototype labels do not establish them. Prevent unauthorized privilege changes and keep an audit record.

## Settings `/staff/settings` (planned)

Settings group clinic/legal identity, payments and invoices, communication channels, and security/maintenance. Each section displays only configuration the role may manage. Provider details must come from confirmed selections and environment configuration rather than embedded credentials. Maintenance mode can pause new public bookings while allowing public browsing and authorized staff operations; its bilingual notice should be previewed before activation. Existing bookings and their customer access need an explicit policy if maintenance affects them. Save/cancel and confirmation actions must make the effect clear.
