# FLA Clinic Website Structure

**Status:** Draft information architecture, aligned with the Stitch page designs on 31 December 2026.

**Requirements authority:** [SRS](../SRS/SRS.md).

**Catalogue authority:** [Clinic Service Catalogue Update — 25 December 2026](../SRS/Clinic%20Service%20Catalogue%20Update%20-%202026-12-25.md).
**Supporting decisions:** [Platform Design](../diagrams/Platform%20Design.md), [Open Questions](../Open%20Questions.md), [Client Information Checklist](../SRS/Client%20Information%20Checklist.md), and [meeting minutes](../MOMs/FLA_Clinic_Meeting_Minutes_15-12-2026.md).

This is the navigation and page-relationship map. The linked documents specify what each page contains and how it behaves:

- [Public website page behavior](STITCH-PUBLIC-PAGES.md)
- [Booking and customer account behavior](STITCH-BOOKING-ACCOUNT.md)
- [Administration page behavior](STITCH-ADMIN-PAGES.md)

The Stitch designs establish page organization and interaction patterns. Example people, horses, prices, claims, and policies are not approved content. Where a design differs from the SRS or the dated catalogue, the requirement source controls. Arabic and English must be supported throughout; mobile and English interaction details still need validation.

## 1. Platform areas and audiences

### Public website

Visitors learn about the clinic, browse approved services and packages, inspect published horses and pedigrees, compare horses, view media and news, and contact the clinic. They can begin a booking action, but saving a booking requires sign-in. Public pages show only published, consented content.

### Customer account

Signed-in customers register private horses, request reviewed changes and public listing, create service-specific bookings, pay through approved external providers, follow text-only service updates, and inspect invoices and notifications. Every record view is limited to its owner. The main account navigation is Dashboard, My Horses, My Bookings, and Profile; details open from these areas and retain deep links.

### Administration

Authorized clinic staff manage operational queues, scheduling, horses, services, packages, content, communication, payments, and settings according to the three project-defined permission levels. The designs use a grouped staff navigation rather than one flat page list. Customer-private and staff-only information remains behind server-side role checks.

## 2. Route conventions and implementation status

Routes below are language-neutral paths; the current Next.js application places pages under a locale segment such as `/ar` or `/en`. Changing language should keep the equivalent destination and remember the choice. Arabic uses RTL and English uses LTR. API identifiers and record IDs do not change with language.

The repository's route names are the source of truth for this documentation. The current application implements the locale-prefixed home page and `/staff` routes. Other paths below are intended routes in the website structure and do not yet have Next.js page files. Use the listed paths when updating Stitch, but do not treat a planned path as a live page.

- Administration uses `/staff`, including `/staff/appointments` for scheduling. These paths already exist in the frontend.
- Booking uses `/booking` in this structure. No booking page is implemented yet.
- Terms uses `/terms` in this structure. No Terms page is implemented yet.

The existing public navigation links to `/about`, `/services`, and `/contact`, but those pages do not yet have page files. The route list below includes intended pages as well as implemented ones. A design screen does not mean a feature is built or its clinic content is approved.

## 3. Public website map

### Main navigation

The primary navigation contains Home `/`, About `/about`, Services `/services`, Horses, Packages `/packages`, and Contact `/contact`. Horses opens Stallions `/stallions`, Mares `/mares`, and Horse Comparison `/horses/compare`. The same destinations must be available through the mobile menu. Account access and a contextual Book/Request action are utility actions outside the primary information menu.

The footer and relevant page sections link to How It Works `/how-it-works`, Media Library `/media`, FLA Clinic News `/news`, Privacy `/privacy-policy`, and Terms `/terms`. FAQ and educational articles are postponed and are absent from initial navigation.

### Discovery pages

Home connects the visitor to clinic identity, current services and the two packages, featured published stallions and mares, selected media, recent news/announcements, a short booking explanation, and contact. About presents approved story, mission, team, credentials, partners, milestones, and testimonials only where content exists. How It Works explains the different service paths and separates request, clinic review, payment, and service tracking. Contact offers approved clinic information, WhatsApp, and an inquiry form with clear validation and submission results.

See [public page behavior](STITCH-PUBLIC-PAGES.md) for section order, actions, and empty/error handling.

### Services and packages

Services `/services` lists published catalogue services. Service Detail `/services/{slug}` explains a selected service's scope, requirements, pricing or quote status, and correct next action. Packages `/packages` lists the two approved breeding packages separately from services. Package Detail `/packages/{slug}` explains inclusions, exclusions, conditions, and the reviewed request path. An unpublished or missing record does not expose draft information.

The current catalogue distinguishes three direct appointment services, six clinic-reviewed service requests including contact-only show preparation, three flexible-duration requests, and two breeding packages reviewed before payment. Fresh/chilled/frozen semen and natural/artificial breeding are applicable options within a package or breeding request, not independent catalogue services. Do not publish unresolved prices or make postponed services bookable. The detailed grouping and unresolved terms are in the [catalogue update](../SRS/Clinic%20Service%20Catalogue%20Update%20-%202026-12-25.md).

### Horses and comparison

Stallions `/stallions` and Mares `/mares` are searchable, filterable catalogues of published, consented records. Stallion Detail `/stallions/{slug}` and Mare Detail `/mares/{slug}` show public identity, approved media, pedigree up to five generations, achievements/offspring or production information, and applicable services. A horse profile can start booking with that horse preselected. Comparison `/horses/compare` accepts stallions with stallions or mares with mares; selection can begin on catalogue cards or profiles. Customer-owned private records never enter public lists, related items, or comparison before approval.

### Media, news, and legal pages

Media Library `/media` is an independent public collection of approved clinic, horse, and event media. Horse video files can be attached to horse profiles and also appear in the library; no YouTube embeds, external video links, or on-site video players are specified. FLA Clinic News `/news` publishes clinic updates and event/auction announcements. Auction pages provide information only; there is no bidding or online sale. Privacy `/privacy-policy` and Terms `/terms` need approved legal text. Educational articles and FAQs remain postponed.

## 4. Booking and account map

### Authentication

Login `/login`, Registration `/register`, and Password Recovery `/password-recovery` are guest routes. Login or registration returns the user to an interrupted protected booking action where safe. Forms must show validation, loading, success, and error states without disclosing sensitive account details.

### Booking entry

Booking `/booking` is a contextual flow reached from a service, package, horse profile, or account action. It restores the chosen service/package/horse after sign-in. The flow collects only fields relevant to that service, validates them before saving, offers approved appointment availability or requested dates/duration, shows a review, then either submits for clinic review or uses the configured external payment provider. It ends with a reference and clear next step. Booking, payment, and tracking states are independent.

Consultation availability uses 15-minute slots during clinic-configured consultation hours. Other appointment duration rules require confirmation. Boarding and teasing use flexible dates/duration. Stallion booking overlap is allowed; a mare conflict rule is still unresolved. There is no general daily capacity cap. Booked prices remain fixed after catalogue price changes. Installments are handled by the selected external provider; card data is never stored by this platform.

### Customer dashboard and records

Dashboard `/account` brings together upcoming appointments, active services, payment alerts, horses, notifications, and quick actions. My Horses `/account/horses` is the private horse register, with detail at `/account/horses/{id}`. Customers may register horses but cannot directly edit registered horse details; later changes are submitted for administrator review. Public-listing requests require owner consent and clinic approval. These request interactions can appear as dialogs or sheets inside horse detail while retaining a linkable record or return point.

My Bookings `/account/bookings` contains upcoming, review, active, completed, cancelled, and rejected views. Booking Detail `/account/bookings/{id}` opens as a drawer or mobile sheet and contains summary, service tracking, payment/invoice, and communication sections. Tracking shows only applicable customer-visible text updates. Staff-only clinical notes remain hidden. Cancellation or rescheduling appears only when an approved policy permits it. Payment and invoice data link to the original booking and booked price.

Profile `/account/profile` contains contact data, preferred language, communication preferences, and account security. Notifications are available from the account shell and dashboard; a separate history page is only needed if the panel cannot support usable history. WhatsApp remains the primary customer notification and communication channel.

See [booking and account behavior](STITCH-BOOKING-ACCOUNT.md) for each step and state.

## 5. Administration map

### Navigation and operations

Overview `/staff` is the landing page and links to pending work. The Operations group contains Bookings `/staff/bookings`, Booking Detail `/staff/bookings/{id}`, Appointments and Regions `/staff/appointments`, Customers `/staff/customers`, Customer Detail `/staff/customers/{id}`, Service Tracking `/staff/tracking`, and Payments/Invoices `/staff/payments`. The Stitch scheduling screen maps to `/staff/appointments`. Record pages should link to related horse, customer, booking, payment, tracking, and notification records without forcing a return to the main menu.

The booking register separates request, booking, and payment state. Booking detail supports authorized review, confirmation, rescheduling, rejection, assignment, approved price, internal notes, and customer communication. Scheduling holds clinic hours, exceptions, availability, service-specific restrictions, and field regions. Tracking is service-specific and text-only. Payment records are reconciled against the selected gateway and invoice provider when configured.

### Catalogue and content

The Catalogue group contains Horses `/staff/horses`, Horse Detail and Pedigree `/staff/horses/{id}`, Horse Requests `/staff/horses/requests`, Services `/staff/services`, and Packages/Pricing `/staff/prices`. Horse requests and package/pricing pages are planned routes; the other listed routes have page files. Horse requests review both publication and detail changes; only approved changes reach public pages. Clinic-owned catalogue horses and customer-registered horses remain distinct. The pedigree editor shows at most five generations.

The Content group contains Media `/staff/media`, News `/staff/news`, and Website Content `/staff/content`. Website Content is a planned route; Media and News have page files. Media publication respects owner consent and file rules; News supports informational event/auction announcements; Website Content manages bilingual drafts, translation review, preview, and publication.

### Communications and system

Notifications `/staff/notifications` records WhatsApp and in-account delivery events. Users/Permissions `/staff/users` has a page file; Settings `/staff/settings` is planned. These areas require the appropriate administrative level. The exact three permission levels are defined by the project team. Sample level names in the design do not constitute an approved access matrix. Settings may cover clinic identity, approved integrations, and maintenance behavior once decisions are confirmed.

Some `/staff` routes already exist as read-only or placeholder application pages. Their presence does not establish completion of the richer Stitch management actions. See [administration page behavior](STITCH-ADMIN-PAGES.md) for intended page sections and operational logic.

## 6. Cross-page rules

### Publication and privacy

Public pages use only published content and owner-approved horse information. Customer routes enforce ownership; staff routes enforce role and assignment scope on the API as well as the interface. Private clinical notes never enter customer-visible timelines. Media and news remain separate content areas even when a file appears in more than one context.

### Navigation and state

Search and filters should preserve the context needed to return from a record. Empty and failure states should explain what happened and offer a useful next step. Booking or payment failures must not be mistaken for success. Desktop drawers can become mobile sheets, but direct record links and browser history still work. All interactive booking flows require verification in both Arabic and English.

### Content approval

The clinic supplies source content; the project team translates it to English and the clinic approves the translation. Legal text, horse publication consent, service descriptions, prices, contact details, staff profiles, and media rights require approval before publication. Stitch examples do not fill gaps in clinic-provided data.

## 7. Open decisions affecting structure

The detailed register remains in [Open Questions](../Open%20Questions.md), the [Client Information Checklist](../SRS/Client%20Information%20Checklist.md), and the [catalogue update](../SRS/Clinic%20Service%20Catalogue%20Update%20-%202026-12-25.md). The decisions with the greatest page impact are:

- Final service descriptions, package inclusions, price and quote rules, and when each request becomes payable.
- Required horse, attendance, location, transport, and donor/recipient fields per service.
- Mare conflict handling, direct-appointment durations outside confirmed consultation slots, clinic hours, and service-specific capacity restrictions.
- Cancellation, rescheduling, refund, tracking-stage visibility, and customer-visible clinical text.
- Payment gateway, installment provider, invoice provider, WhatsApp provider, templates, and in-account notification events.
- Horse video file limits/storage/presentation, owner consent, public horse fields, and approved news/media.
- The exact three administrative levels and staff assignment scope.

No unresolved clinic rule should be inferred from a sample Stitch state or implemented as a silent requirement change.
