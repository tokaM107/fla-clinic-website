# FLA Clinic Website Structure

**Document status:** Draft - content and information architecture  
**Primary requirement source:** [SRS](../SRS/SRS.md)  
**Supplementary sources:** [Platform Design](../diagrams/Platform%20Design.md), [Open Questions](../Open%20Questions.md), [Client Information Checklist](../SRS/Client%20Information%20Checklist.md), [Meeting Minutes](../MOMs/FLA_Clinic_Meeting_Minutes_15-12-2026.md)

**Latest catalogue source:** [Clinic Service Catalogue Update — 28 December 2026](../SRS/Clinic%20Service%20Catalogue%20Update%20-%202026-12-28.md). It supersedes older service groupings and booking-flow assumptions in this document. Items marked for clinic confirmation remain unresolved.

**UI/UX design status:** The Stitch UI/UX designs have not yet been updated to reflect the 28 December 2026 clinic changes. Any `DONE` label in the Stitch design columns refers to the earlier design version and does not mean that screen has been revised for the updated package/service split, service descriptions, or booking and payment flows. Affected screens must be revised before design approval or implementation handoff.

## Purpose and Scope

This document defines the pages, content, user actions, relationships, and business workflows for the FLA Clinic platform. It is an information-architecture document, not a visual design or implementation specification.

The platform is a bilingual Arabic-and-English equine veterinary clinic platform for reproduction and breeding services. It contains:

- A public website for visitors.
- A signed-in customer portal.
- An administrative dashboard for clinic staff and administrators.

The document distinguishes three states:

| Marker | Meaning |
| --- | --- |
| Confirmed | Supported by the SRS or a recorded project decision. |
| Proposed | A useful page or feature implied by the project, but not explicitly required or still awaiting clinic approval. |
| TBD | Missing clinic, policy, integration, or design information. |

## 1. Website Overview

### Purpose

FLA Clinic's website must explain the clinic, present its breeding and veterinary services, allow customers to manage registered horses, support service-specific bookings, process approved payments, and provide booking and service-status follow-up.

### Main business activities

- Two breeding packages with clinic review before payment.
- Three direct appointment services: uterine swab, uterine lavage, and mare ultrasound examination.
- Six clinic-reviewed service requests: breeding service (التشبية), semen collection and analysis, stallion semen freezing, horse transport, embryo transfer, and show preparation (contact-only).
- Three flexible-duration requests: frozen semen receipt and storage, boarding and monitoring, and mare and foal boarding.
- Fresh/chilled/frozen semen and natural/artificial breeding are options within packages or the breeding request, not standalone catalogue services.
- Horse catalogue management and pedigree presentation.
- Booking, payment, invoicing, and text-only service tracking.
- Media, news, event announcements, and auction announcements without auction or sales transactions.

### Target users

| User | Main needs |
| --- | --- |
| Visitor | Understand the clinic, browse services and horses, compare horses, view public media and announcements, contact the clinic. |
| Registered customer | Sign in, register and update private horses directly, submit public-listing requests, submit public-detail update requests after approval, book services, pay, track service progress, view invoices and notifications. |
| Clinic staff | Review and manage assigned bookings, customers, horses, schedules, tracking updates, and notifications. |
| Administrator | Configure the full platform, including users and permissions, content, prices, media, news, and reports. |

### Platform areas

1. **Public website:** Public and customer-facing information.
2. **Customer portal:** Authenticated account, horse, booking, tracking, payment, and notification areas.
3. **Admin dashboard:** Operational and content-management tools.

## 2. Hierarchical Sitemap

```mermaid
flowchart TD
    Root["FLA Clinic Platform"]

    Root --> Public["Public Website"]
    Public --> Home["Home"]
    Public --> About["About Us"]
    Public --> Services["Services"]
    Services --> ServiceDetail["Service Details"]
    Public --> Booking["Booking / Request Entry"]
    Public --> Stallions["Stallions"]
    Stallions --> StallionDetail["Stallion Details"]
    Public --> Mares["Mares"]
    Mares --> MareDetail["Mare Details"]
    Public --> Compare["Horse Comparison"]
    Public --> Packages["Packages and Pricing"]
    Packages --> PackageDetail["Package Details"]
    Public --> HowItWorks["How It Works"]
    Public --> Media["Media Library"]
    Public --> News["FLA Clinic News"]
    Public --> Contact["Contact Us"]
    Public --> Policies["Privacy Policy / Terms"]

    Root --> Customer["Customer Portal"]
    Customer --> Auth["Login / Registration"]
    Customer --> Dashboard["Customer Dashboard"]
    Dashboard --> Profile["Personal Information"]
    Dashboard --> Horses["My Horses"]
    Horses --> HorseDetail["Horse Details - drawer/sheet"]
    Dashboard --> Bookings["My Bookings"]
    Bookings --> BookingDetail["Booking Details - drawer/sheet"]
    BookingDetail --> Tracking["Service Tracking - tab"]
    BookingDetail --> Payments["Payments and Invoices - tab"]
    Dashboard --> Notifications["Notifications - dropdown/panel"]

    Root --> Admin["Admin Dashboard"]
    Admin --> Overview["Overview"]
    Admin --> HorseAdmin["Horses and Pedigrees"]
    Admin --> ServiceAdmin["Services and Packages"]
    Admin --> BookingAdmin["Bookings"]
    Admin --> CustomerAdmin["Customers"]
    Admin --> TrackingAdmin["Service Tracking"]
    Admin --> PaymentAdmin["Payments and Invoices"]
    Admin --> MediaAdmin["Media Management"]
    Admin --> NewsAdmin["News and Announcements"]
    Admin --> ContentAdmin["Website Content"]
    Admin --> NotificationAdmin["Notifications"]
    Admin --> Settings["Settings"]
```

### Public website pages

| Page | Proposed route | Parent | Requirement status | Intended user | Stitch design |
| --- | --- | --- | --- | --- | --- |
| Home | `/` | Root | Confirmed | Visitor, customer | DONE |
| About Us | `/about` | Root | Confirmed | Visitor | DONE |
| Services | `/services` | Root | Confirmed | Visitor, customer | NOT YET |
| Service Details | `/services/{slug}` | Services | Confirmed | Visitor, customer | DONE |
| Booking / Request Entry | `/booking` | Root or contextual service/package CTA | Confirmed | Customer; guest is prompted to sign in | NOT YET |
| Stallions | `/stallions` | Root | Confirmed | Visitor, customer | DONE |
| Stallion Details | `/stallions/{slug}` | Stallions | Confirmed | Visitor, customer | DONE |
| Mares | `/mares` | Root | Confirmed | Visitor, customer | DONE |
| Mare Details | `/mares/{slug}` | Mares | Confirmed | Visitor, customer | DONE |
| Horse Comparison | `/horses/compare` | Stallions or Mares | Confirmed | Visitor, customer | DONE |
| Packages and Pricing | `/packages` | Root or Services | Confirmed | Visitor, customer | DONE |
| Package Details | `/packages/{slug}` | Packages and Pricing | Confirmed | Visitor, customer | DONE |
| How It Works | `/how-it-works` | Root or footer/contextual link | Confirmed | Visitor, customer | DONE |
| Media Library | `/media` | Root | Confirmed | Visitor, customer | DONE |
| FLA Clinic News | `/news` | Root | Confirmed | Visitor, customer | DONE |
| Contact Us | `/contact` | Root | Confirmed | Visitor, customer | DONE |
| Privacy Policy | `/privacy-policy` | Root or Footer | Confirmed | Public | DONE |
| Terms and Conditions | `/terms` | Root or Footer | Confirmed | Public | DONE |
| FAQ | `/faq` | Root or Support | Proposed, postponed | Public | NO |
| Educational Articles | `/articles` | News | Proposed, postponed | Public | NO |

Route names are language-neutral. `/en` and `/ar` locale behaviour is a presentation decision and may be implemented through the selected localization approach.

### Customer portal pages

| Page | Proposed route | Parent | Requirement status | Access | Stitch design |
| --- | --- | --- | --- | --- | --- |
| Login | `/login` | Auth | Confirmed | Guest | DONE |
| Registration | `/register` | Auth | Confirmed | Guest | DONE |
| Password Recovery | `/password-recovery` | Auth | Confirmed | Guest | DONE |
| Customer Dashboard | `/account` | Root | Confirmed | Customer | DONE |
| Personal Information | `/account/profile` | Dashboard | Confirmed | Customer | DONE |
| My Horses | `/account/horses` | Dashboard | Confirmed | Customer | DONE |
| Horse Details | `/account/horses/{id}` | My Horses | Confirmed; drawer/sheet preferred | Customer | DONE |
| Public Update Request | `/account/horses/{id}/public-update-request` | Horse Details | Confirmed; modal/drawer flow | Customer | DONE |
| Public Listing Request | `/account/horses/{id}/public-listing-request` | Horse Details | Confirmed; modal/drawer flow | Customer | DONE |
| My Bookings | `/account/bookings` | Dashboard | Confirmed | Customer | DONE |
| Booking Details | `/account/bookings/{id}` | My Bookings | Confirmed; drawer/sheet with tabs preferred | Customer | DONE |
| Service Tracking | `/account/bookings/{id}/tracking` | Booking Details | Confirmed; tab in booking details | Customer | DONE |
| Upcoming Appointments | `/account/appointments` | Dashboard | Consolidated into My Bookings filter/dashboard section | Customer | DONE |
| Payments and Invoices | `/account/payments` | Dashboard | Consolidated into booking-details tab | Customer | DONE |
| Notifications | `/account/notifications` | Dashboard | Confirmed; dropdown/panel preferred, full page only if history requires it | Customer | DONE |

Horse and booking detail routes must enforce customer ownership. Staff-only clinical notes and private owner information must never be public or visible outside authorized access.

The customer portal should minimize full-page navigation. Its primary areas are Dashboard, My Horses, My Bookings, and Profile. Horse details, booking details, public-listing/update requests, tracking, payments, invoices, and notifications should use drawers, dialogs, tabs, expandable rows, or mobile full-screen sheets where practical. Important records must retain deep-linkable routes and browser history even when presented in an overlay.

### Admin dashboard pages

| Page | Proposed route | Requirement status | Intended user | Stitch design |
| --- | --- | --- | --- | --- |
| Overview | `/staff` | Confirmed | Administrator and assigned staff | NOT YET |
| Horses and Pedigrees | `/staff/horses` | Confirmed | Authorized horse managers | NOT YET |
| Horse Detail and Pedigree Editor | `/staff/horses/{id}` | Confirmed | Authorized horse managers | NOT YET |
| Horse Requests | `/staff/horses/requests` | Confirmed | Administrator or assigned reviewer | NOT YET |
| Services | `/staff/services` | Confirmed | Service managers and administrators | NOT YET |
| Packages and Pricing | `/staff/prices` | Confirmed | Authorized price managers | NOT YET |
| Appointments and Regions | `/staff/appointments` | Confirmed | Authorized operations staff | NOT YET |
| Bookings | `/staff/bookings` | Confirmed | Assigned operations staff | NOT YET |
| Booking Detail | `/staff/bookings/{id}` | Confirmed | Assigned operations staff | NOT YET |
| Customers | `/staff/customers` | Confirmed | Authorized staff | NOT YET |
| Customer Detail | `/staff/customers/{id}` | Confirmed | Authorized staff | NOT YET |
| Service Tracking | `/staff/tracking` | Confirmed | Assigned service staff | NOT YET |
| Payments and Invoices | `/staff/payments` | Confirmed | Authorized finance staff | NOT YET |
| Media Library | `/staff/media` | Confirmed | Authorized content staff | NOT YET |
| FLA Clinic News | `/staff/news` | Confirmed | Authorized content staff | NOT YET |
| Website Content | `/staff/content` | Confirmed | Authorized content staff | NOT YET |
| Notifications | `/staff/notifications` | Confirmed | Authorized operations/content staff | NOT YET |
| Users and Permissions | `/staff/users` | Confirmed | System administrator | NOT YET |
| Settings | `/staff/settings` | Confirmed | System administrator | NOT YET |

The staff pages use the locale prefix, for example `/ar/staff/appointments` and `/en/staff/appointments`. API paths are language-neutral. The table includes planned pages. The read-only views use live data. Staff and system administrators currently have clinic-wide read access pending the assignment rules in OQ-06.

| Staff page | API endpoint | Purpose |
| --- | --- | --- |
| Staff portal | `POST /api/auth/sign-in`, `GET /api/auth/me`, `POST /api/auth/sign-out` | Sign in, check the session and sign out |
| `/staff` | `GET /api/staff/dashboard` | Read counts and the five latest bookings |
| `/staff/horses` | `GET /api/staff/horses` | Read clinic and customer horses |
| `/staff/horses/{id}` | `GET /api/staff/horses/:id` | Read a horse and its owner |
| `/staff/customers` | `GET /api/staff/customers` | Read customers and horse counts |
| `/staff/customers/{id}` | `GET /api/staff/customers/:id` | Read a customer and their horses |
| `/staff/bookings` | `GET /api/staff/bookings` | Read booking requests |
| `/staff/bookings/{id}` | `GET /api/staff/bookings/:id` | Read booking details, including the region ID when supplied |
| `/staff/payments` | `GET /api/staff/bookings/payments` | Read bookings with a saved amount or payment status |

### Recommended admin portal grouping

The admin portal should use grouped navigation rather than presenting every page as one flat menu. Grouping reflects staff tasks and reduces cognitive load without changing routes, permissions, or deep links.

| Navigation group | Pages | Primary purpose |
| --- | --- | --- |
| **Overview** | Overview | Operational summary, alerts, pending work, and shortcuts into queues |
| **Operations** | Bookings, Booking Detail, Appointments and Regions, Customers, Service Tracking, Payments and Invoices | Receive and process customer work from booking through payment and service follow-up |
| **Catalogue** | Horses and Pedigrees, Horse Detail and Pedigree Editor, Horse Requests, Services, Packages and Pricing | Maintain horses, services, packages, prices, and approval requests |
| **Content** | Media Library, FLA Clinic News, Website Content | Publish and maintain public website content |
| **Communications** | Notifications | Send approved operational messages and review delivery status |
| **Administration** | Users and Permissions, Settings | Manage access, integrations, clinic configuration, and system settings |

**Navigation behavior:** Keep Overview as the landing page. Show only groups and pages allowed by the signed-in user's role. Allow staff to pin or access frequently used pages from the dashboard. Keep Booking Detail, Horse Detail, and other record pages as deep-linkable routes opened from their parent list or dashboard queue. Do not hide urgent queue counts inside collapsed groups; show badges for pending bookings, horse requests, failed payments, and notification failures.

**Experience rule:** Grouping is for navigation only. Search, filters, bulk actions, and record-level workflows remain inside the relevant list/detail pages. Operations staff should be able to move from a booking to its customer, horse, payment, tracking, and notification records without returning to the main menu.

## 3. Detailed Public Page Specifications

### Home

**Purpose:** Introduce FLA Clinic and guide visitors to services, horse profiles, booking, media, and contact.

**Target User:** Visitor or registered customer.

**Page Sections:**

1. **Hero**
   - Main headline and introduction to FLA Clinic.
   - Primary action: Start a Booking / Request.
   - Secondary action: Explore Services.
   - Data: approved clinic profile and bilingual copy.
   - Destinations: booking entry point and Services.
2. **About FLA Clinic**
   - Brief clinic introduction, mission, and areas of expertise.
   - Data: approved clinic profile content.
   - Destination: About Us.
   - Conditions: publish approved claims and translations only.
3. **Packages and Services**
   - Show two clear catalogue entry points: **Packages** and **Services**.
   - Show a small preview of the two packages and selected service cards, without public booking-workflow group labels or badges.
   - The Services preview links to Services; the Packages preview links to Packages and Pricing.
   - Show Fresh/Chilled/Frozen and Natural/Artificial as applicable options within package or breeding-request details, never as standalone service cards.
   - Data: bilingual records from the dated clinic catalogue update, with clinic-confirmed publication values.
   - Conditions: do not list veterinary examination, vaccinations, or field visits as currently bookable. Keep unresolved prices and details flagged for confirmation. Workflow groups remain internal and are explained in How It Works and on individual service detail pages.
4. **Featured Stallions**
   - Separate stallion showcase using approved public catalogue records.
   - Display available public profile information and link to each horse profile.
   - Destination: view all stallions.
   - Conditions: show only published, approved records.
5. **Featured Mares**
   - Separate mare showcase using approved public catalogue records.
   - Display available public profile information and link to each horse profile.
   - Destination: view all mares.
   - Conditions: show only published, approved records.
6. **Media Gallery**
   - Selected approved clinic photos and videos.
   - Destination: full Media Library.
   - Conditions: follow the Media Library rules for file-based horse videos; do not introduce external video links or on-site video players.
7. **Latest News**
   - Latest clinic announcements, updates, and relevant news.
   - Destination: all FLA Clinic News.
   - Conditions: event, auction, and sale information is informational only; no online auction or sales transactions.
8. **How Booking Works**
   - Booking journey steps: Explore Services; Select a Service; Submit Your Booking by selecting the relevant horse and entering required booking details through the website; Booking Confirmation, with status follow-up and confirmation according to the actual service-specific process.
   - Actions: Explore Services and enter the booking flow.
   - Conditions: explain that booking requires a signed-in customer. Do not imply immediate confirmation or payment where the service requires clinic review or confirmed costs.
9. **Appointment CTA**
   - Headline: “Care Worthy of Your Horse’s Heritage.”
   - Supporting text: choose a package or service and follow its appointment, clinic-review, or contact flow.
   - Primary action: Start a Booking / Request.
   - Secondary action: Explore Services.
   - This is a separate content section from How Booking Works, not an extension or background for its steps. Visual styling and image treatment are outside this document's information-architecture scope.
10. **Seasonal Auctions & Sales** (conditional)
   - Active, clinic-approved auction or sale announcements only.
   - Show the section only while at least one active announcement exists; otherwise omit it.
   - Destination: relevant informational announcement.
   - Conditions: announcements only; the website does not support auction, bidding, purchase, or sale transactions.
11. **Footer**
   - Clinic information.
   - Quick navigation links.
   - Services links.
   - Contact information and social media links.
   - Data: approved clinic profile and contact content.
   - Conditions: show only supplied and approved contact details.

**Homepage exclusions:** Keep Featured Stallions and Featured Mares separate. Do not add standalone sections for Pedigree & Arabian Horse Heritage, Achievements & Progeny, or Why FLA Clinic; relevant horse details belong on horse profiles, and clinic information belongs in About FLA Clinic or existing homepage sections. Do not add a generic “How It Works” section beyond the booking journey specified above. Do not create extra homepage service categories such as “Specialized Services”; show service cards under Services.

The About Us page requires approved clinic story, mission, vision, team, licenses, partners, testimonials, achievements, and contact content. Sections may be hidden until their content is supplied and approved. Service offering status and remaining contact details remain subject to confirmation.

### About Us

**Purpose:** Present the clinic identity, story, mission, vision, people, credentials, partners, and approved achievements.

**Sections:** Clinic story and introduction; mission; vision; medical and administrative team; licenses and accreditations; partners and cooperating organizations; achievements; approved testimonials; contact summary.

**Data:** Approved clinic profile, mission and vision, team records, license and accreditation records, partner records, achievement records, testimonials, logo/brand content, and contact information.

**Actions:** Open contact and services.

**Conditions:** Display only content supplied and approved by the clinic. Hide any section for which no approved content exists. Publish partner names/logos, team photos, testimonials, achievements, licenses, and certificates only after the required permissions and approvals are confirmed.

### Services

**Purpose:** Show all published public services and route users to the correct booking workflow.

**Sections:** Page introduction; a single catalogue of published services with bilingual names, short descriptions, listed price or “clinic will quote,” availability, and a flow-appropriate action. Do not visibly divide or label the catalogue by booking workflow. Show Preparation appears as a service with a Contact the Clinic action and no price.

**Data:** Admin-managed service catalogue.

**Actions:** Search or filter if implemented; open service detail; use a concise action applicable to the item (Book, Request, or Contact).

**Conditions:** Keep packages on the separate Packages and Pricing page. Hide unpublished or paused items. Do not expose internal booking-method groups as public categories, tabs, badges, or filters. Veterinary examination, vaccinations, and field visits are not current bookable catalogue entries. Confirm disputed prices and wording before publication.

### Service Details

**Purpose:** Give complete information for one standalone service and start its approved workflow.

**Sections:**

1. Service overview: Arabic/English name, category, short and detailed description, media.
2. Service eligibility: prerequisites, horse/horses required, and preparatory documents or tests.
3. Process: clinic-supplied steps, showing only applicable stages.
4. Booking instructions and exact next step for this service: choose appointment and pay; submit for clinic review; request a flexible duration for a quote; or contact the clinic for Show Preparation. Explain only the selected service's applicable flow here.
5. Horse/selection section: relevant stallion, mare, or customer horse.
6. Listed service price, quote/payment timing, and any exclusions or additional costs.
7. Additional costs: transport or field costs where confirmed.
8. Booking action: sign-in prompt or direct workflow start.

**Data:** Bilingual service, price, service-horse roles, policy, internal booking-method, and required-field records. Packages are independent catalogue records and do not belong to a service.

**Conditions:** Direct appointment services accept payment after slot selection. Package, reviewed-service, and flexible-duration requests must go through clinic review and receive a final payment request before payment. Show Preparation is contact-only. The precise meaning of التشبية and several price/term details remain open.

### Booking / Request Entry

**Purpose:** Provide a language-neutral route for a selected service or package to resume or begin its appropriate signed-in workflow.

**Proposed route:** `/booking`. Preserve selected `service` or `package` identifiers in route state/query parameters; IDs and routes remain language-neutral.

**Behavior:** If no catalogue item is selected, show only the two public entry points, Packages and Services, then let the customer choose an item. Do not show internal workflow groups on this entry screen. If a service/package is already selected, continue directly to its relevant form. Prompt guests to sign in/register and return them to the same selection afterward. Show only applicable horse, breeding, appointment, duration, location, and request fields.

**Payment behavior:** Direct appointment services proceed to payment after an available appointment is selected. Package, clinic-reviewed, and flexible-duration requests are submitted for clinic review and must not accept payment until the clinic sends the final price/payment request. Show Preparation stays on the contact flow and has no direct booking or payment action.

**States:** Request submitted/pending clinic review; clinic response/payment requested; payment success/failure; booking confirmed; validation and availability errors. Keep booking, payment, and service tracking as separate states.

**Conditions:** A package is a standalone catalogue item, not a service option. Do not assume a 15-minute slot rule for the three direct appointment services until confirmed.

### Stallions

**Purpose:** Present the clinic-owned stallion catalogue.

**Sections:** Catalogue introduction; search and filters; stallion cards; comparison selection.

**Card fields:** Main photo, Arabic name, English name, color, service fee, status, and open/compare actions.

**Filters:** Breed, age, color, availability/status, and approved catalogue attributes; exact filter requirements TBD.

**Conditions:** Only public, clinic-approved catalogue records appear. Customer horses appear only after explicit publication approval.

### Stallion Details

**Purpose:** Describe an individual stallion and its associated services.

**Sections:**

1. Horse overview: Arabic/English name, breed, date of birth or age, color, height, specifications, public status, main image.
2. Media: approved photos and uploaded horse video files. Video presentation must match the confirmed file/storage approach.
3. Pedigree: sire, dam, and grandparents, maximum five generations.
4. Achievements: year, placing/title, organizing body, podium photo.
5. Offspring: offspring name, photo, and achievement summary.
6. Available services: linked services and prices.
7. Stallion fee table: package or service fee where applicable.
8. Compare action.
9. Book service action for applicable services.
10. Public listing/ownership caveat: no owner-private information.

**Hidden conditions:** Hide achievement, offspring, and optional media sections when no data exists.

### Mares

**Purpose:** Present approved public mare profiles.

**Sections:** Catalogue introduction; search and filters; mare cards; comparison selection.

**Card fields:** Main photo, Arabic/English name, breed, status, color, and open/compare actions.

**Filters:** Breed, age, color, availability/status, production history, embryo-transfer status, and catalogue attributes when supplied.

### Mare Details

**Purpose:** Describe a mare and relevant breeding or embryo-transfer information.

**Sections:** Horse overview; media; pedigree; achievements; production record or previous foals; embryo-transfer program status; donor/recipient designation; public status; available services and prices; compare action; book-service action.

**Status:** Available for sale, available for service, or display only. A public sale transaction must not be implemented.

### Horse Comparison

**Purpose:** Compare two or three horses of the same type side by side.

**Sections:** Horse selection; common comparison table.

**Fields:** Photo, breed, age, color, height, pedigree summary, achievements, available services, status, and stallion service fee where applicable.

**Actions:** Add or replace a horse, remove a horse, open profile, start service booking.

**Rules:** Stallions only compare with stallions; mares only compare with mares. Maximum three horses; minimum one or two, subject to UX approval.

### Packages and Pricing

**Purpose:** Present published service packages and related prices.

**Sections:** Package introduction; two independent package cards; inclusions; listed prices and currency; applicable conditions; offers/discounts when approved; request action; cancellation/modification/refund policy when supplied.

**Data:** Independent package, bilingual description, inclusions, listed price, offer, and request-action records.

**Actions:** Open package details and submit a package request.

**Package click behavior:** Selecting a package opens its details view or page. Show its name, bilingual description, inclusions, features, conditions, listed price and currency, applicable fees, and cancellation/modification/refund policy. Use **Request This Package** because clinic review is required before final price/payment.

**Booking/request flow:** The customer signs in or registers, provides mare and breeding/insemination details, and submits the request. The clinic reviews details and availability, then sends the final price and payment request. Successful payment confirms the package. Provide clear request, review, payment, success, and error states.

**Conditions:** Show only packages published by clinic staff. Preserve the final price on existing bookings when public prices change. Clearly distinguish the listed price from any clinic-confirmed final price.

### Package Details

**Purpose:** Provide complete information about one published package and guide the visitor into the correct booking or clinic-review request flow.

**Proposed route:** `/packages/{slug}`. Route names remain language-neutral; Arabic and English content are displayed according to the selected locale.

**Page sections:**

1. Package name in Arabic and English.
2. Short and detailed package description.
3. Included procedures, services, or deliverables.
5. Package features and conditions.
6. Price, currency, and applicable additional fees.
7. Transport or location-related costs when applicable.
8. Cancellation, modification, and refund policy.
9. Required mare and breeding/insemination details.
10. Booking or clinic-review request action.

**Actions:** The visitor can return to Packages and Pricing and select **Request This Package**. The customer must sign in or register before submitting the request.

**Booking behavior:** After sign-in, collect the mare and requested breeding/insemination details. Submit the request for clinic review. The clinic confirms details, availability, final price, and payment request. Confirm the package only after successful payment.

**Conditions:** Show only published packages and a request action. Show clear validation, clinic-review, success, and payment-failure states. Preserve selected package, inclusions, and confirmed price in the resulting booking.

### How It Works

**Purpose:** Explain the general customer journey from selecting a service through booking, payment when applicable, and service-status follow-up.

**Sections:** Choose a package or service; provide the relevant horse and service details; select an appointment or request flexible dates/duration when applicable; submit a request for clinic review when required; pay at the correct stage; follow service updates.

**Content rules:** Explain the distinct booking and payment paths at a general level: direct appointment services require selecting an available time and paying directly; package, clinic-reviewed, and flexible-duration requests require clinic review and a clinic-issued final payment request before payment; Show Preparation is contact-only. These are explanatory steps, not public service categories. Slot length and hours for direct appointments remain subject to clinic confirmation.

**Actions:** Link to Services, Packages and Pricing, Booking, and Contact Us.

**Conditions:** This page is informational and must not replace service-specific booking flows. It must not state unapproved service mappings, availability rules, or payment-provider details as final requirements. Explain that tracking updates are text-only and WhatsApp is the primary notification channel; optional transport stages appear only when relevant.

### Media Library

**Purpose:** Provide a public independent collection of approved clinic and horse media.

**Sections:** Media introduction; category/filter list; photo collection; uploaded video file list; optional links to associated horse profiles.

**Data:** Media category, publication status, optional associated horse, bilingual metadata, and file metadata. Media may be independent clinic/general media or linked to a specific horse. The optional horse association applies to both photos and videos.

**Actions:** Filter, open media detail, download or access a video file only through the clinic-approved presentation method.

**Rules:** No YouTube embeds, external video links, or on-site video players. A horse photo or video may appear in both the Media Library and the associated horse profile; use one approved media record and do not duplicate the file. Independent media with no horse association remains in the Media Library and is not shown on a horse profile. General clinic videos belong in News unless they are also approved for the Media Library.

### FLA Clinic News

**Purpose:** Publish clinic news, initiatives, event announcements, auction announcements, and approved general clinic videos.

**Sections:** News introduction; category filters; news/announcement list; detail view; related media; announcement category and date.

**Actions:** Open detail, filter, and return to list.

**Rules:** Educational articles and FAQs are postponed. Auction and sale information is informational only; no bidding, purchase, auction, or sales transactions.

### Contact Us

**Purpose:** Let visitors reach the clinic and submit approved enquiries.

**Sections:** Clinic address; phone; official WhatsApp; email; working hours; map; enquiry form; social links.

**Enquiry fields:** Name, phone or email, preferred contact method, subject, horse-related context if relevant, message, privacy consent.

**Actions:** Submit, call, email, WhatsApp, open map.

**Conditions:** Contact details and enquiry delivery destination are TBD. Validate input and show success/error states.

### Privacy Policy and Terms

**Purpose:** State legal, account, horse, payment, privacy, and website-use terms.

**Sections:** Policy introduction; collection and use; account data; horse data; owner-consent and publishing; payment and cards; cookies or analytics if used; communications; rights and responsibilities; retention and deletion; contact.

**Data:** Clinic-approved legal text.

**Status:** TBD; no policy text was supplied.

## 4. Customer Portal Specifications

### Registration

**Purpose:** Create a customer account.

**Fields:** Full name, email, phone, password, password confirmation, Arabic/English preference, language consent, privacy acceptance.

**Actions:** Register, sign in, recover password.

**Conditions:** Validate required fields and clear errors. Email or phone verification requirements are TBD.

### Login and Password Recovery

**Purpose:** Authenticate customers and recover access.

**Fields:** Email/phone, password, and recovery identifier.

**Actions:** Sign in, recover password, return to registration.

**Rules:** Signed-in access is required for bookings and customer-private records.

### Customer Dashboard

**Purpose:** Provide an overview of account relationships and next actions.

**Sections:** Account summary; upcoming appointments; active bookings; current service progress; payment alerts; unread notifications if enabled; registered horse summary; quick booking entry point.

**Actions:** Open horses, bookings, appointments, payments, notifications, profile, or start a booking.

**Rules:** Show only records belonging to the signed-in customer.

**Portal pattern:** This is one of the four primary customer areas. Upcoming appointments, payment alerts, active tracking, and notifications should be dashboard sections or expandable panels rather than separate primary pages.

### Personal Information

**Purpose:** View and maintain customer data.

**Fields:** Name, contact email, phone, address/location, language preference, password/security controls, communication preferences.

**Actions:** View, edit, save, cancel, or recover password.

**Conditions:** Communication preference options and verification rules remain TBD.

### My Horses

**Purpose:** Register, view, and directly update private customer-owned horses used for services.

**Portal pattern:** Keep the horse list as the main page. Open horse details in a drawer on desktop or a full-screen sheet on mobile; use modal/drawer forms for registration and listing/update requests.

**Sections:** Horse list; registration entry point; horse status; publication status; update/request links.

**Fields:** Arabic name, English name, breed, date of birth/age, sex/type, color, height, specifications, photos, production information where applicable, and owner-supplied public-listing request if used.

**Actions:** Register, open details, edit private data directly, select for service, submit a public-listing request, or submit a public-detail update request after public approval.

**Rules:** Customers may directly add and update private horse records. Publication does not happen through registration alone and requires a separate approved public-listing request. Changes to a public listing may not be made directly; they require a separate update request.

### Horse Details

**Purpose:** Show a customer's private horse record and submitted public-listing/public-update requests.

**Sections:** Horse summary and public/private/pending status; directly editable private details; linked bookings/services; public-listing-request history; public-update-request history.

**Actions:** Edit private details directly, request public publication, submit a public-detail update request after publication, open related bookings.

**Conditions:** Staff-only owner, clinical, and review notes must remain hidden. Direct editing is limited to the private service record; after public approval, public-detail edits remain request-based.

### My Bookings

**Purpose:** List active and historical bookings.

**Portal pattern:** Use filters for upcoming, pending, active, completed, cancelled, and rejected bookings. Open booking details in a drawer or mobile full-screen sheet instead of requiring separate primary navigation.

**Sections:** Booking summary; current/upcoming bookings; completed/cancelled/rejected bookings; booking status and payment status.

**Actions:** Filter, open booking, cancel or reschedule only if the clinic allows it, pay/retry if applicable.

**Rules:** Booking status and payment status are separate states. Cancellation and modification policy is TBD.

### Booking Details

**Purpose:** Show the complete selected booking and associated work.

**Portal pattern:** Organize the drawer/sheet with tabs for Summary, Tracking, Payment & Invoice, and Communication. Preserve a deep-linkable route for refresh, sharing, and browser history.

**Sections:** Booking reference and created date; service; package and preserved price; selected horses/stallion/mare; appointment/flexible dates or field location; customer and clinic confirmations; booking status; payment summary; tracking summary; staff-visible/ customer-visible notes; invoice link.

**Actions:** View tracking, view invoice, retry payment, request cancellation/modification if allowed, contact clinic.

**Conditions:** Hide transport-only steps and private clinical notes.

### Service Tracking

**Purpose:** Show the customer's applicable service lifecycle.

**Sections:** Text-only timeline; stage name; date/time; approved customer-visible note; current stage; completed/upcoming/hidden stages.

**Actions:** View booking detail, view notification, contact clinic.

**Rules:** Hide stages that do not apply. Do not attach images. Staff and clinic decide visible stages and results. The proposed lifecycle is not a final service-specific template.

### Upcoming Appointments

**Purpose:** Summarize scheduled appointments.

**Sections:** Date/time, service, horse, location or clinic, status, payment status, linked booking.

**Actions:** Open booking, follow clinic cancellation/rescheduling process.

**Portal pattern:** Do not make this a separate primary portal page. Show upcoming appointments on the dashboard and provide an Upcoming filter inside My Bookings.

### Payments and Invoices

**Purpose:** Display financial records and access invoices.

**Sections:** Payment history; amount and currency; payment type; provider reference; payment status; booking link; invoice status and download action.

**Statuses:** Pending, partially paid, paid, failed, refunded.

**Rules:** Card data must not appear or be stored. Installment plans and collections are external-provider functions. Invoice fields and provider are TBD.

**Portal pattern:** Present payment and invoice information in the booking-details Payment & Invoice tab. A consolidated payment history can remain available through a dashboard shortcut if the record volume later justifies it.

### Notifications

**Purpose:** Provide confirmed in-account system notifications for relevant customer activity.

**Sections:** Booking, payment, service, horse request, and customer account notifications.

**Actions:** Open related record, mark read, review communication.

**Conditions:** WhatsApp remains the primary customer notification channel, with confirmed in-account system notifications available in the customer portal. The final notification event list and whether every WhatsApp event is duplicated in-account remain TBD.

**Portal pattern:** Use a notification bell with a dropdown or panel. Keep a full notification page as a later fallback only if the notification history becomes too large for the panel.

## 5. Core Booking Workflows

### Booking entry points

A customer may start a booking from:

- A service detail page.
- A stallion or mare profile.
- A package or price entry point.
- The customer dashboard.

All entry points must require sign-in before submission.

### Service-specific workflow

1. **Select catalogue item:** choose one standalone service or one of the independent packages.
2. **Select horse(s):** show mare, stallion, or customer horse fields only when required.
3. **Provide service details:** show breeding/insemination choices, horse, location, or other fields applicable to the selected item.
4. **Schedule:** direct appointment services require an available clinic appointment; flexible storage/boarding services collect requested dates and duration. Slot length and hours for direct appointment services need clinic confirmation.
5. **Provide customer details:** prefill signed-in customer information and collect missing service-specific details.
6. **Review:** show the selected catalogue item, horse, schedule/location, listed price or quote process, additional costs, policies, and required consent.
7. **Submit or pay:** direct appointment flows pay after slot selection. Package, clinic-reviewed, and flexible-duration flows submit for clinic review; payment is available only after the clinic sends the final price and payment request. Show Preparation is contact-only.
8. **Confirmation:** show a clear success state and booking reference; notify by WhatsApp and through applicable in-account system notifications.

### Workflow groups

| Internal workflow group (not a public category) | Applicable catalogue items | Main scheduling and confirmation behavior | Status |
| --- | --- | --- | --- |
| Package request | Two-Attempt Breeding Package; Frozen Semen Two-Attempt Package | Submit mare and breeding details; clinic reviews and sends final price/payment request; payment confirms package | Clinic update received; package validity/options still have open questions |
| Direct appointment | Uterine Swab; Uterine Lavage; Mare Ultrasound Examination | Select available appointment and pay directly; confirm only after successful payment | Clinic update received; slot length and working hours to confirm |
| Clinic-reviewed request | Breeding Service (التشبية); Semen Collection and Analysis; Stallion Semen Freezing; Horse Transport; Embryo Transfer | Submit relevant details; clinic reviews availability, schedule, and final price before requesting payment | Clinic update received; specific pricing/operating details remain open |
| Contact request | Show Preparation | Contact the clinic; no public price or direct booking action | Clinic update received |
| Flexible duration | Frozen Semen Receipt and Storage; Boarding and Monitoring; Mare and Foal Boarding | Request period/duration; clinic reviews availability and total before payment request | Clinic update received; boarding price periods remain open |

### Booking statuses

The final status set is TBD. The following labels are proposed only for information architecture:

- Created/Pending review
- Confirmed
- Payment pending
- Paid/partially paid
- Rejected
- Rescheduled
- Cancelled
- In progress
- Completed

Booking status must remain separate from payment status and service-tracking status.

### Failure and rejection behavior

- Validation failure: identify the affected field and preserve entered information.
- Slot unavailable: remove it from availability or keep it visible but unavailable; the clinic must choose.
- Payment failure: retain the booking, show the failure, and allow retry if the clinic-approved flow permits it.
- Request rejection: show a clear result and reason if approved for customer display.
- Clinic reschedule/cancel: show updated appointment, reason if approved, and notification.
- Duplicate submission: avoid duplicate bookings/payments and show the existing reference.

## 6. Admin Dashboard Specifications

### Overview

**Purpose:** Summarize operational status.

**Displays:** Booking counts, upcoming appointments, pending requests, payments, active services, unread follow-ups, and relevant reports.

**Actions:** Open affected work queues.

**Permissions:** Administrator and assigned staff.

### Horses and Pedigrees

**Manage:** Names, type, breed, age, color, height, specifications, photos, uploaded video files, public status, ownership/publisher separation, pedigree links up to five generations, achievements, offspring, production records, service links, stallion fees, and mare fields.

**Actions:** Create, edit, archive/hide, review horse-detail update requests, review public-listing requests, associate services, and manage media.

**Search/filter:** Horse name, type, breed, status, owner, and publication state.

**Rules:** Clinic-owned horses form the public catalogue. Customer-only records remain private unless approved. Public owner consent is required.

### Services and Packages

**Manage:** Standalone service names, categories, descriptions, eligibility, process, media, service prices, offers, discounts, horse roles, availability, booking workflow, cancellation/refund policy, and published/paused state. Manage packages independently in the package catalogue; do not attach the current breeding packages to services.

**Actions:** Add, edit, hide/pause, configure package, and update prices.

**Rules:** Keep veterinary examination, vaccinations, and field visits out of the current bookable catalogue. Keep breeding methods and semen types as package/service options, not separate services. Keep Show Preparation contact-only.

### Appointments and Regions

**Manage:** Consultation working hours, 15-minute slot availability, field-service regions, transport zones/areas, and service-specific restrictions.

**Actions:** Configure schedules, unavailable dates/slots, and region coverage.

**Rules:** No general daily capacity cap. Service-specific restrictions require approval.

### Booking Management

**Display:** Booking reference, customer, horses, service/package, schedule/location, preserved price, booking and payment states, staff notes, tracking progress.

**Actions:** Receive, search/filter, confirm, reject, reschedule, cancel, assign staff, update service-specific details, and request payment or additional information.

**Search/filter:** Status, service, date, customer, payment state, and assigned staff.

### Customers

**Display:** Personal details, registered horses, bookings, payment summary, account status, and communication preferences.

**Actions:** Search, view, edit approved fields, suspend/reactivate account, and open related records.

**Privacy:** Staff should see only records needed for their assigned role.

### Service Tracking Management

**Manage:** Service-specific stages, saved text statuses, customer-visible text notes, date/time, and tracking visibility.

**Actions:** Select saved status or enter custom text, advance or revise applicable stages, and trigger WhatsApp and applicable in-account system notifications.

**Rules:** Text-only updates; no customer-visible images or private clinical notes. Exact stages and owners remain TBD.

### Payments and Invoices

**Display:** Booking, customer, amount, payment status, provider transaction, invoice, refund state, and reconciliation.

**Actions:** Review and reconcile, issue or reissue invoice, record approved provider status/refund, and export for approved accounting use.

**Rules:** Never store card data. Installment collection remains external. Accounting, tax, currency, refund, and invoice requirements are TBD.

### Media Management

**Manage:** Uploads, category, publication state, ordering, photo/video associations, and horse-profile associations.

**Actions:** Upload, edit metadata, categorize, reorder, associate, hide/delete, and preview only through the approved non-player file method.

### News and Announcements

**Manage:** News, initiatives, event announcements, auction announcements, publication dates, categories, media, and visibility.

**Actions:** Create, edit, publish, schedule, unpublish, and archive.

**Rules:** No auction bidding or sales transaction. Educational articles and FAQs remain postponed.

### Website Content

**Manage:** Public page text, translations, clinic information, contact details, service-area notes, policies, and approved featured content.

**Actions:** Create/edit, review English translation, publish, unpublish, and archive.

### Notifications

**Manage:** Notification events, recipients, WhatsApp account/templates, in-account system notifications, retry state, and delivery record.

**Actions:** Send approved operational notifications and review delivery status.

**Rules:** WhatsApp is primary. Exact provider, templates, and in-account event coverage are TBD.

### Users and Permissions

**Manage:** Three administrative levels, assigned staff accounts, role definitions, access, suspension, and initial administrator.

**Actions:** Create, edit, assign, suspend, and review access.

**Rules:** Exact role names and permissions are project-team decisions and must be approved before implementation.

### Settings

**Manage:** Clinic profile, locale preference, currency, payment/invoice integration settings, WhatsApp settings, scheduling settings, legal links, and operational configuration.

**Rules:** Only approved integrations and values are exposed.

## 7. User Roles and Permissions

The SRS identifies visitor, customer, clinic staff, and system admin. The project has also confirmed that there are three administrative permission levels, but exact roles are TBD.

| Area | Visitor | Customer | Assigned Staff | System Admin |
| --- | --- | --- | --- | --- |
| Public pages, horses, services, media, news | View | View | View | Manage/view |
| Horse comparison | View/create comparison | View/create comparison | View | Manage data |
| Register/login | Register/login | Manage own account | Staff login | Full account administration |
| Own horses | None | Register and update private records; request public listing; submit public-detail updates after approval | Review/approve public listing and public-detail updates if assigned | Manage |
| Public catalogue horses | View | View | Manage if assigned | Manage |
| Own bookings | None | Create, view, track, pay/retry | View/manage assigned | Manage |
| Other customers' bookings | None | None | View assigned scope | Full scope |
| Own payments/invoices | None | View/download | View/manage assigned | Full scope |
| Service tracking | None | View customer-visible text | Update assigned stages | Manage |
| News/media | View public | View public | Create/manage if assigned | Manage |
| Services/prices | View public | View public | Manage if assigned | Manage |
| Users/permissions | None | None | Own profile only | Manage |

Customer-private and staff-only records must be protected by ownership and role checks. The exact three staff/admin permission levels and staff assignment rules are TBD.

## 8. User Journeys

### Visitor exploring services

```mermaid
flowchart LR
    A[Visit Home] --> B[Open Services]
    B --> C[Select Category]
    C --> D[Open Service Details]
    D --> E{Service bookable?}
    E -->|Yes| F[View required workflow]
    E -->|No| G[View contact/enquiry]
    F --> H[Sign in or register]
```

### Visitor exploring a horse

```mermaid
flowchart LR
    A[Open Stallions or Mares] --> B[Filter catalogue]
    B --> C[Open horse profile]
    C --> D{Add comparison?}
    D -->|Yes| E[Compare 2-3 horses]
    D -->|No| F[View services]
    F --> G[Open booking entry]
```

### Customer booking a service

```mermaid
flowchart TD
    A[Select service or horse] --> B{Signed in?}
    B -->|No| C[Sign in/register]
    C --> D
    B -->|Yes| D[Start service workflow]
    D --> E[Select applicable horse/package]
    E --> F[Enter location or select schedule]
    F --> G[Review details and preserved price]
    G --> H{Payment required?}
    H -->|No| I[Submit clinic-review request]
    H -->|Yes| J[Use selected gateway/provider]
    J --> K{Payment successful?}
    K -->|Yes| L[Confirmed success state]
    K -->|No| M[Payment failure/retry state]
    I --> N[Wait for clinic confirmation]
```

### Customer registering or updating a horse

```mermaid
flowchart LR
    A[Open My Horses] --> B{Add or edit?}
    B -->|Add| C[Enter horse details]
    B -->|Edit| D[Update private horse details directly]
    C --> E[Save private record]
    D --> E
    E --> F[Select for service]
    E --> G[Submit public-listing request]
    G --> H{Clinic approves?}
    H -->|Yes| I[Add approved copy to public catalogue]
    H -->|No| J[Keep private and show result]
    I --> K{Customer proposes public change?}
    K -->|Yes| L[Submit public-detail update request]
    L --> M{Clinic approves?}
    M -->|Yes| N[Apply public-record change]
    M -->|No| O[Keep public record unchanged]
```

### Customer tracking a service

```mermaid
flowchart LR
    A[Open Dashboard or Booking] --> B[Open Service Tracking]
    B --> C[View applicable text timeline]
    C --> D[Receive WhatsApp update]
    D --> E{In-account system notification applies?}
    E -->|Yes| F[Open related notification]
    E -->|No| G[Continue from booking]
```

### Admin managing horses

```mermaid
flowchart TD
    A[Open Horses] --> B{Choose action}
    B --> C[Create/edit public horse]
    B --> D[Manage pedigree]
    B --> E[Review update request]
    B --> F[Review public listing request]
    E --> G[Approve or reject]
    F --> G
    G --> H[Publish only approved changes]
```

### Admin managing a booking

```mermaid
flowchart LR
    A[Receive booking] --> B[Validate/confirm information]
    B --> C{Approve?}
    C -->|Yes| D[Confirm/reschedule]
    C -->|No| E[Reject]
    D --> F[Update payment/tracking]
    F --> G[Notify customer]
```

## 9. Content and Data Inventory

| Group | Required information | Status |
| --- | --- | --- |
| Clinic profile | Clinic name, story, mission, vision, logo, brand files, address, map, phone, WhatsApp, email, hours, social links | Clinic data partially available; remaining items TBD |
| Services | Final Arabic/English names, categories, descriptions, eligibility, steps, package, prices, policies, media | Proposed list available; final clinic approval TBD |
| Booking rules | Mandatory fields, horse attendance, locations, appointments, flexible durations, review steps, conflicts | Partial; clinic decisions TBD |
| Stallions | Bilingual name, photos/videos, breed, age, color, height, specifications, status, pedigree, achievements, offspring, services, fee | Structure available; inventory content TBD |
| Mares | Stallion fields plus production record, embryo-transfer status, donor/recipient designation, status | Structure available; inventory content TBD |
| Pedigrees | Sire, dam, grandparents, up to five generations, parent relationships | TBD; Mr. Ahmed Ismail assists |
| Packages/pricing | Package, inclusions, price, currency, fees, offers, discounts, transport costs, cancellation/refund rules | TBD |
| Payment | Gateway, methods, currency, tax, settlement, refund, fee, installment provider, invoice provider | TBD |
| Booking and tracking | Status options, stage owners, applicable stages, visible results, response time | Proposed stages available; final approval TBD |
| Media | Horse photos/videos, clinic photos/videos, formats, sizes, storage limits, rights, categories | Approximately 25-30 horses and 1-2 videos per horse; technical/media limits TBD |
| News | News, initiatives, event and auction announcements, publication ownership | TBD; educational articles postponed |
| Legal | Privacy policy, terms, cookie policy if applicable, owner consent and content rights | TBD |
| Customer | Name, contact details, language, account status, communication preferences | Data structure proposed; preferences TBD |

## 10. Page Relationships and Navigation

### Main navigation

The public primary navigation should contain only the core pages needed for clinic discovery and service conversion:

- Home
- About Us
- Services
- Horses
  - Stallions
  - Mares
  - Horse Comparison
- Packages and Pricing
- Contact Us

The following pages remain available but should be placed in the footer or linked contextually from relevant pages:

- How It Works
- Media Library
- FLA Clinic News
- Privacy Policy
- Terms and Conditions

The customer login/account action should be presented separately as an account button or utility action, not as a primary public-navigation item. FAQ and educational articles must remain absent or deferred until explicitly approved and launched.

Expose **Book / Request** as a contextual header or page action linking to `/booking`; it is a conversion action, not a primary information-architecture navigation item.

The **Horses** navigation item should open a dropdown containing **Stallions**, **Mares**, and **Horse Comparison**. The dropdown may also provide a link to the general horse catalogue if one is introduced during design. Each destination remains accessible on mobile through an expandable menu item.

### Content relationships

- Service pages link to relevant horse profiles and published packages.
- Stallion and mare profiles link to available services and prices.
- Stallion cards, profiles, and comparison all support the compare action.
- A horse profile can start a service booking.
- Customer booking detail links to horse details, tracking, payment, and invoice records.
- Customer dashboard links to every core account area.
- Horse/booking/payment/tracking records remain linked through reviewable references.
- Admin horse, booking, payment, tracking, service, and customer pages reference the same managed records.

### Page-to-feature mapping

| Page area | Core feature |
| --- | --- |
| Home/About/Contact | Clinic content and contact |
| Services/Service Detail | Service catalogue and booking entry |
| Stallions/Mares/Profiles/Comparison | Horses and pedigrees |
| Packages/Pricing | Packages and preserved booking prices |
| Media Library | Independent public media |
| News | News and informational announcements |
| Registration/Login/Account | Account and authentication |
| My Horses | Horse registration and review requests |
| My Bookings/Booking Detail | Booking workflow and status |
| Service Tracking | Text-only lifecycle |
| Payments/Invoices | Payment and invoice records |
| Notifications | WhatsApp and confirmed in-account system notifications |
| Admin dashboard | Operations and content management |

## 11. Open Questions

### Business decisions

| Question | Why it matters | Affected pages/features | Owner |
| --- | --- | --- | --- |
| Confirm the latest service descriptions and any changes to the two packages, three direct appointment services, six clinic-reviewed requests, and three flexible-duration requests | Prevents incorrect catalogue copy and payment flows | Services, Packages, Booking, staff queue | Clinic |
| Confirm the meaning and procedure of “التشبية” | Defines customer-facing description and request fields | Service Details, Booking, tracking | Clinic operations |
| Which horse, horses, attendance, and transport details are required | Prevents invalid or incomplete bookings | Service Detail, Booking, My Horses | Clinic operations |
| Mare conflict rule | Determines whether a booking should be blocked or rescheduled | Booking and booking management | Clinic operations |
| Whether the standard breeding package includes fresh/chilled only or other semen options, and validity of both packages' attempts | Defines package choices and terms | Packages, package request, staff queue | Clinic |
| Uterine lavage final price (SAR 200–250 or SAR 350) and whether it varies by case | Prevents publishing a contradictory price | Services, appointment payment | Clinic/finance |
| Period covered by the two boarding prices | Defines flexible-duration quote and price display | Services, booking, staff quote | Clinic/finance |
| Horse transport area (Al Rahmaniyah or Janadriyah) and distance calculation | Defines the transport request and quote | Service Details, Booking, staff quote | Clinic/finance |
| Embryo-transfer exclusions, including donor breeding fees, recipient mare, and medication | Prevents incorrect package/service expectations | Service Details, Booking, staff quote | Clinic/finance |
| Whether 6–12-hour ultrasound monitoring for frozen semen is universal policy | Determines whether to state this as general customer information | Package Details | Clinic operations |
| Cancellation, modification, refund, and rescheduling policies | Determines customer and staff actions | All service and booking pages | Clinic/finance |
| Stage names and owners for each service | Determines customer tracking and staff permissions | Tracking, staff dashboard, notifications | Clinic operations |
| Which text status and clinical results may be public to customers | Prevents unauthorized or unclear medical disclosure | Tracking, Booking Details | Clinic |
| Exact three administrative permission levels | Controls staff scope and security | Admin and Users/Permissions | Project team |

### Content decisions

| Question | Why it matters | Affected pages/features | Owner |
| --- | --- | --- | --- |
| Clinic story, mission, vision, team, licenses, partners, testimonials, achievements, and approved contact details | Required public identity and trust content | Home, About, Contact | Clinic |
| Exact Arabic/English clinic content and slogan | Ensures approved bilingual content | Entire public website | Project team translation/clinic review |
| Complete horse inventory and pedigrees | Required catalogue content | Stallion/Mare profiles, comparison | Clinic/Mr. Ahmed Ismail |
| Horse owner publication consent and rights | Protects owners and supports catalogue publication | Horse profiles and listing requests | Clinic/horse owners |
| Public photos, videos, media, and news ready for publication | Required media and news content | Media, News, profiles | Clinic |
| Contact address, working hours, WhatsApp, email, and social links | Core visitor communication | Home, Contact, footer | Clinic |

### Functional decisions

| Question | Why it matters | Affected pages/features | Owner |
| --- | --- | --- | --- |
| Working hours and 15-minute slot configuration | Enables appointment availability | Appointment booking, admin scheduling | Clinic operations |
| Whether the three direct appointment services use 15-minute slots and which working hours apply | Enables correct appointment selection | Booking, admin scheduling | Clinic operations |
| Unavailable slot presentation: hidden or unavailable | Defines availability interaction | Appointment booking | Clinic |
| Payment gateway, methods, currency, fees, tax, refund, and settlement | Required for payments and acceptance | Checkout, payment history | Clinic/finance |
| Installment provider and eligibility rules | External provider integration only | Checkout, payment history | Clinic/technical team |
| Digital invoice provider and required fields | Required for compliant invoice records | Payments and invoices | Accounting team |
| WhatsApp account/provider and templates | Required for primary notifications | Notifications, tracking, bookings | Clinic/technical team |
| In-account notification event list | Defines customer notification scope | Notifications | Clinic/technical team |
| Horse-video formats, sizes, storage, and approved file access method | Deployment and media design | Horse profiles, Media | Clinic/technical team |
| Hosting topology, deployment, storage, backups, and capacity | Production operations | Entire platform | Technical team |
| Horse update/publication review fields and approver | Defines customer request workflow | My Horses, Admin requests | Clinic/project team |

## 12. Requirements Gaps and Inconsistencies

1. The SRS requires Privacy and Terms pages but does not provide approved legal text or a confirmed policy-preparation owner.
2. The SRS defers educational articles and FAQ, while the original public sitemap proposes them. They remain proposed or postponed and should not be included in initial-release scope.
3. The How It Works page is confirmed as a public informational page, but its content must remain limited to the approved general journey and must not invent service rules or payment-provider details.
4. "Packages and Pricing" is a confirmed public page. Its route is proposed as `/packages`; final navigation labels may be refined during design.
5. The delivery plan labels an estimated 400 bookings/customers, while the SRS records 400 horses/customers as a planning estimate. This is a capacity-estimation ambiguity, not a booking-capacity requirement.
6. The SRS lists bank transfer and cash on delivery in payment examples, but no clinic decision confirms enabled methods or provider support.
7. The SRS has a proposed 15-minute slot rule for consultations and an unresolved scope for other appointment services. The rule should not be generalized until confirmed.
8. The proposed tracking lifecycle has 12 stages, but the SRS requires service-specific visibility and approved stages. Optional transport stages must not be globally shown.
9. The exact public fields for customer-owned horses and the request-review form are unresolved.
10. The platform design refers to additional booking and dashboard workflows, but it must not override the SRS or invent unconfirmed medical, scheduling, or mare-conflict rules.
11. The "Status: available for sale" field for mares is confirmed as public horse status, but online sale functionality is explicitly out of scope.
12. The clinic supplied a structured catalogue update on 28 December 2026. The website structure now reflects its separate package/service groups and payment flows; unresolved prices and operating details must remain flagged and configurable.
13. The one-month delivery plan includes a Contact enquiry endpoint and PDF/README output; this architecture document does not infer whether the clinic supplied all required fields or the approved delivery channel.
