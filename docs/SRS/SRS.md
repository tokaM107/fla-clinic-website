# Software Requirements Specification (SRS)

## Clinic FLA Veterinary Clinic Platform

**Version:** 1.3 — Updated from Consolidated Project Requirements

**Date:** 18 December 2026

**Status:** Under review; not yet fully accepted

**Language:** English

**Source:** Scope of Work and Technical Plan report (FLA Clinic report)

**Update note:** Requirements updated following the clinic meeting held on 15 December 2026 and the consolidated project requirements.

---

## 1. Introduction

### 1.1 Purpose

This document defines the functional and non-functional requirements of the Clinic FLA platform, a complete bilingual (Arabic and English) digital platform for Clinic FLA Veterinary Clinic.

It is the primary reference for the project scope and the basis of the contract between both parties. Any item not included here is out of scope unless the parties agree to it in writing.

### 1.2 About the Client

Clinic FLA is a veterinary clinic specialized in horses and breeding services, including natural breeding, artificial insemination, and embryo transfer. It operates in the Kingdom of Saudi Arabia.

### 1.3 Project Goals

| ID | Goal |
| --- | --- |
| G-1 | Present the clinic's services professionally in both Arabic and English. |
| G-2 | Present stallions and mares with their pedigrees and achievements. |
| G-3 | Allow customers to book services online and pay for them. |
| G-4 | Allow customers to follow service status step by step. |
| G-5 | Allow clinic staff to manage content, prices, and bookings from a dashboard. |

### 1.4 Scope

**Included**

- UX/UI design and an interactive prototype
- Custom full-stack frontend and backend development
- Public services website
- Horses section, including stallions, mares, pedigrees, and horse comparison
- Media gallery
- Booking system
- Packages and pricing
- Package details
- Customer account
- Service tracking
- Payment system
- Admin dashboard
- Testing and quality assurance
- Deployment, maintenance, and support

**Out of scope:**

- Native mobile applications
- Medical content preparation or clinical advice
- Final medical information and prices
- Payment gateway activation and third-party fees
- Hardware, vehicle operations, or physical clinic services
- Features not listed in this document

### 1.5 Definitions and Abbreviations

| Term | Meaning |
| --- | --- |
| SRS | Software Requirements Specification |
| UX/UI | User experience / user interface |
| RTL / LTR | Right-to-left / left-to-right text direction |
| Prototype | Interactive design prototype |
| Pedigree | Family tree (sire, dam, and grandparents) |
| Admin | System administrator or clinic staff |
| Customer | Horse owner or breeder |
| API | Application programming interface |
| Full-Stack | Frontend and backend developed together |
| Responsive | Design that adapts to all screen sizes |
| ET | Embryo Transfer |
| AI | Artificial Insemination |

### 1.6 References

1. Scope of Work and Technical Plan report for the Clinic FLA platform (submitted proposal).
2. [Platform Design](../diagrams/Platform%20Design.md)
3. [Clinic meeting minutes, 15 December 2026](../MOMs/FLA_Clinic_Meeting_Minutes_15-12-2026.md)
4. [Open Questions](../Open%20Questions.md)

### 1.7 Document Conventions

Every requirement has a unique ID:

- **FR-xx**: Functional requirement
- **NFR-xx**: Non-functional requirement
- **UI-xx**: Interface requirement
- **TC-xx**: Technical requirement
- **QA-xx**: Testing requirement
- **AC-xx**: Acceptance criterion

These IDs are used in testing, acceptance, and the traceability matrix.

## 2. Overall Description

### 2.1 Product Perspective

The platform is a standalone web application built entirely with custom software. The confirmed application stack is Next.js for the frontend and NestJS for the backend APIs. PostgreSQL is used for persistent application data. It consists of:

1. A public website for visitors and customers
2. A customer account
3. An admin dashboard
4. A backend server with a database and APIs
5. An external online payment gateway

### 2.2 User Classes

| Class | Description | Permissions |
| --- | --- | --- |
| Visitor | Unregistered user | Browse the site, horses, services, and horse comparisons. |
| Customer | Registered local or international breeder | Book services, pay, track horses at the clinic, register and manage horses, and manage the account. |
| Clinic staff | Member of the management team | Manage bookings and update service status according to assigned role. |
| System admin | Top-level administrator | Manage all dashboard areas, users, and roles. |

### 2.3 Operating Environment

- Modern desktop, tablet, and mobile browsers, including Chrome, Safari, Firefox, and Edge.
- A web server with a database and an HTTPS certificate.

### 2.4 Constraints

1. Implementation must use a custom full-stack architecture.
2. The frontend must use Next.js.
3. The backend APIs must use NestJS.
4. PostgreSQL must be used for persistent application data.
5. Arabic (RTL) and English (LTR) must be supported on every page.
6. The client must approve the design before programming starts.
7. The implementation depends on content and data supplied by the client.
8. Hostinger is the intended hosting provider, but the final server topology and deployment method remain to be confirmed.
9. Customers must be signed in to book a service or make a reservation.
10. The platform will not import historical booking records; booking records begin when the platform launches.
11. The platform does not require a general daily booking or service-capacity limit. Service-specific restrictions may be applied when approved by the clinic.

### 2.5 Assumptions and Dependencies

- The client provides the content, logo, visual identity, and data on time.
- The clinic selects the online payment gateway, payment methods, installment provider, and invoicing process before implementation. The project team only integrates the approved external payment and invoicing providers and does not define or operate the clinic's accounting process.
- The client is responsible for obtaining horse owners' consent to publish their horses' photos and names.
- The project team translates clinic-provided content into English, and the clinic reviews and approves the translations.
- Required content and configuration inputs are listed in the separate [Client Information Checklist](Client%20Information%20Checklist.md).
- The expected seasonal volume is approximately 400 bookings/customers from November through June. This does not necessarily represent 400 unique horses. It is a planning estimate, not a performance service level, and demand may grow after launch.

Any delay in content or approvals may affect the agreed schedule.

## 3. Functional Requirements

### 3.1 UX/UI Design

| ID | Requirement |
| --- | --- |
| UI-01 | Create a complete interface design that matches the clinic's identity and services. |
| UI-02 | Provide an easy and clear user experience for visitors. |
| UI-03 | Provide responsive design for desktop, tablet, and mobile. |
| UI-04 | Support Arabic (RTL) and English (LTR) with easy language switching. |
| UI-05 | Design all pages and user flows before programming begins. |
| UI-06 | Present an interactive prototype to the client for review and approval before implementation. |
| UI-07 | Include realistic editable sample data and booking buttons in the prototype without medical information or final prices. |

**Acceptance:** The client must provide written approval of the interactive prototype before development starts.

### 3.2 Main Website Pages

The platform must include at least:

- Home
- Services, with a detail page for each service
- Packages and pricing
- How It Works, explaining the general service and booking stages
- Stallions
- Mares
- Horse profile
- Horse comparison
- Media Library, as a section independent from FLA Clinic News
- FLA Clinic News, including event and auction announcements
- About us, containing the clinic story, mission, vision, team, licenses, partners, testimonials, and achievements supplied and approved by the clinic
- Booking
- Customer account
- Contact us
- Privacy policy
- Terms and conditions

Educational articles, FAQs, and general educational content are postponed and are not required for the initial release.

#### Packages and Pricing Page

The Packages and Pricing page is a public catalogue page for presenting the clinic's available service packages and prices. It must:

- Display active packages with their Arabic and English names, descriptions, included services, features, price, currency, and applicable conditions.
- Allow visitors to browse packages by service or service category.
- Link each package to its related service detail page and, when the package is bookable, to the applicable booking flow.
- Display only packages and prices published by clinic staff.
- Support package visibility changes from the admin dashboard without deleting historical package or booking information.
- Preserve the package and price selected for an existing booking even if the clinic later changes the public package or price.
- Clearly identify packages that require clinic confirmation before the final cost or schedule is established.
- Support Arabic RTL and English LTR presentation and responsive layouts on desktop, tablet, and mobile.

The page must not imply that a package is bookable when its related service has not been approved as bookable. Package prices, inclusions, offers, discounts, and booking-button visibility are managed through the Packages and Prices requirements in Section 3.7.

#### How It Works Page

The How It Works page is a public informational page explaining the general customer journey from selecting a service to completion. It must:

- Explain the main stages: choose a service, select the relevant horse or horses, select a package when applicable, provide location or service details when required, select an appointment or requested date, review the request and cost, complete payment when applicable, and follow the service status.
- Explain that customers must create an account and sign in before making a booking or reservation.
- Explain that booking steps and required information vary by service.
- Explain that consultations use clinic-configured 15-minute appointment slots and that boarding and teasing use flexible requested dates and durations.
- Explain that transportation, vaccination, field visits, and show preparation may require clinic review before arrangements, scheduling, and final costs are confirmed.
- Explain that customers can track text-based service updates through their account and receive WhatsApp notifications as the primary channel.
- Explain that transport and other optional stages appear only when relevant to the selected service.
- Link visitors to the Services, Packages and Pricing, Booking, and Contact Us pages.
- Support Arabic RTL and English LTR presentation and responsive layouts on desktop, tablet, and mobile.

This page is informational and must not replace the service-specific booking flows. It must not present unapproved service mappings, fixed availability rules, or payment-provider details as final requirements.

### 3.3 Services Section

**FR-S01:** The site must provide an admin-managed service catalogue. The categories and standalone services below are proposed and require clinic confirmation before being treated as the final service list. Only services confirmed as bookable may show a booking button. Each published service page must support its own description, media, packages, and prices as provided by the clinic.

The booking-method group is a workflow attribute only. It does not change the proposed website category structure or merge services. Booking methods and service-to-group mappings remain subject to clinic review and approval.

| Proposed website category | Standalone service | Arabic service name | Proposed booking-method group | Proposed booking details |
| --- | --- | --- | --- | --- |
| Consultations and examinations | Veterinary Examination | الفحص البيطري | Appointment-based | Select an available appointment during clinic working hours in 15-minute slots. |
| Consultations and examinations | Reproductive Examination | فحص التناسل | Appointment-based | Select an available appointment during clinic working hours in 15-minute slots. |
| Consultations and examinations | Pregnancy Examination | فحص الحمل | Appointment-based | Select an available appointment during clinic working hours in 15-minute slots. |
| Consultations and examinations | Pregnancy Follow-up | متابعة الحمل | Appointment-based | Select an available appointment during clinic working hours in 15-minute slots. |
| Breeding and reproduction | Natural Breeding | التلقيح الطبيعي | Breeding and reproduction | Provide the relevant mare, stallion, or both as required; submit for clinic confirmation when needed. |
| Breeding and reproduction | Artificial Insemination | التلقيح الصناعي | Breeding and reproduction | Provide the relevant mare, stallion, or both as required; submit for clinic confirmation when needed. |
| Breeding and reproduction | Semen Services | خدمات السائل المنوي (طازج / مبرد / مجمد) | Breeding and reproduction | Select the semen type within the service: fresh, chilled, or frozen. Provide the relevant mare, stallion, or both as required; submit for clinic confirmation when needed. |
| Breeding and reproduction | Semen Collection | جمع السائل المنوي | Breeding and reproduction | Provide the relevant mare, stallion, or both as required; submit for clinic confirmation when needed. |
| Breeding and reproduction | Semen Analysis | تحليل السائل المنوي | Breeding and reproduction | Provide the relevant mare, stallion, or both as required; submit for clinic confirmation when needed. |
| Breeding and reproduction | Embryo Transfer | نقل الأجنة | Breeding and reproduction | Provide the relevant mare, stallion, or both as required; submit for clinic confirmation when needed. |
| Boarding and care | Boarding/Accommodation | الإقامة / الإيواء | Flexible-duration | Select the horse and request a start date and duration; fixed appointment slots do not apply. |
| Boarding and care | Teasing | التشبية | Flexible-duration | Select the horse and request a start date and duration; whether this is booked independently or with boarding remains to be confirmed. |
| Field and support services | Transportation | النقل | Request-based | Submit the horse, location, and service details. The clinic reviews the request and confirms arrangements, scheduling, and applicable costs. |
| Field and support services | Vaccination | التطعيم | Request-based | Submit the horse, location, and service details. The clinic reviews the request and confirms arrangements, scheduling, and applicable costs. |
| Field and support services | Field Visit | الزيارة الميدانية | Request-based | Submit the horse, location, and service details. The clinic reviews the request and confirms arrangements, scheduling, and applicable costs. |
| Field and support services | Show Preparation | تجهيز الخيل للعروض | Request-based | Submit the horse, location, and service details. The clinic reviews the request and confirms arrangements, scheduling, and applicable costs. |

The clinic must confirm the complete list, individual service names and categories, which services are bookable, the available semen options, and whether embryo transfer is offered as a standalone service or teasing is offered as a service. Fresh, chilled, and frozen semen are options within the Semen Services booking flow unless the clinic later approves separate booking services.

**FR-S02:** FLA Clinic News may display informational announcements about events, auctions, and sales. The platform must not implement an online auction system or manage auction or sale operations and transactions.

**FR-S03:** Staff must be able to add new services and edit or pause existing services from the dashboard without programming.

### 3.4 Horses Section: Stallions and Mares

**FR-H01:** Each horse must have a profile page containing:

- Name in Arabic and English
- Photos and videos, if available
- Type, breed, age, color, height, and specifications
- A visual, organized pedigree tree showing up to five generations
- Sire's offspring, achievements, and championships, if available
- Available services and linked prices
- A book-service button

**FR-H02:** A visitor must be able to select two or three horses of the same type and compare them side by side. Stallions must be compared with stallions and mares with mares. The comparison table must show photo, breed, age, color, height, pedigree summary, achievements, available services, status, and stallion service fee where applicable. Every horse card and profile page must include a compare button.

**FR-H03:** Each horse can have achievements containing year, placing or title, organizing body, and a podium photo. This section must be hidden automatically when no achievements exist.

**FR-H04:** The stallion profile must show the stallion's offspring with name, photo, and achievements. This section must be hidden automatically when no data exists.

**FR-H05:** Each stallion must have a card containing a photo, color, service fee, and status. The card must open the stallion's interactive profile page.

**FR-H06:** The platform must provide a stallion service-fee table whose values are editable from the dashboard.

**FR-H07:** Mare profiles must include the fields listed in FR-H01 and FR-H05, plus:

- Production record or previous foals, if the clinic wishes to show it
- Whether the mare is in the embryo transfer program
- Whether she is a donor or recipient
- Status: available for sale, available for service, or display only

**FR-H08:** Stallions and mares presented in the clinic catalogue are clinic-owned. A customer may register and manage their own horse privately for services. Adding a customer-owned horse to the public catalogue requires a separate publication request that the clinic must review and approve. Public-listing approval does not permit direct public-record editing; the customer must submit a separate update request for every proposed change to the publicly displayed horse data. Customer registration of a horse for service does not automatically publish that horse in the public catalogue.

### 3.5 Media Library

The Media Library is an independent website section. Media items may be independent clinic/general photos or videos, or may be associated with a specific horse. Horse-related photos and videos may appear both in the Media Library and on the relevant horse profile. General clinic videos may appear in FLA Clinic News.

| ID | Requirement |
| --- | --- |
| FR-M01 | Provide a Media Library section for clinic and horse photos and videos. |
| FR-M02 | Allow approved horse-related photos and videos, including achievements and events, to appear in both the Media Library and the relevant horse profile. The same media item may be referenced in both places; it must not require duplicate file records. |
| FR-M03 | Allow dashboard users to upload, delete, reorder, and categorize media independently of FLA Clinic News. |
| FR-M04 | Horse videos must be uploaded as files. Do not use YouTube embeds, external video links, or on-site video players. The approved presentation method for these files remains to be confirmed. |
| FR-M05 | Plan storage for an initial estimate of 25-30 horses with 1-2 video files per horse. Confirm video sizes, formats, and storage limits before deployment. |

### 3.6 Booking System

**FR-B01:** A customer must create an account and be signed in to book or make a reservation. Each service must use its own booking flow, showing only the fields and steps that apply. Detailed flows must be reviewed during UX/UI design and approved before backend implementation:

1. Choose the service.
2. Choose the relevant horse or horses (mare, stallion, or both), when needed for the service.
3. Choose a package, when applicable. A package may include one or more services.
4. Set the horse's location for transport or delivery, when needed.
5. Choose an available appointment or request a flexible date and duration, as applicable to the service.
6. Review the booking details and cost.
7. Proceed to payment, when applicable, after required arrangements and costs have been confirmed.

The proposed booking-method group and method for each standalone service are listed in the service catalogue in Section 3.3. These are workflow proposals only and require clinic review and approval. Services remain individually listed and managed, with their own descriptions, details, and pricing. Individual booking flows may require additional service-specific fields and steps.

| ID | Requirement |
| --- | --- |
| FR-B02 | Design clear success and error states for booking submission, validation failures, and payment issues. |
| FR-B03 | Receive and save booking requests, then make them available to clinic staff for follow-up and management. |
| FR-B04 | Validate booking data before it is saved or processed. |
| FR-B05 | Display each step according to the selected service. For example, location should appear only for transport or delivery. |
| FR-B06 | For appointment-based services, including veterinary examinations, reproductive examinations, and pregnancy examination/follow-up, use clinic-configured working hours and 15-minute appointment slots. An unavailable slot must not be bookable; it may be hidden or shown as unavailable. |
| FR-B07 | For boarding and teasing, allow the customer to request a flexible start date and duration. Do not reject these requests because of a fixed appointment-slot conflict; the clinic expects to receive horses at any time. Whether teasing is booked independently or as part of boarding remains to be confirmed. |
| FR-B08 | Allow multiple mares to be booked with the same stallion for overlapping times. A stallion booking alone must not create an availability conflict. |
| FR-B09 | Do not assume or enforce a mare booking-conflict rule until the clinic clarifies it. Record the rule as an open decision. |
| FR-B10 | Do not enforce a general daily service-capacity limit. Apply only service-specific booking restrictions and confirmation rules approved by the clinic. |
| FR-B11 | For breeding and reproduction services, collect the relevant mare, stallion, or both according to the selected service. Submit the booking to the clinic for confirmation when required. |
| FR-B12 | For transportation, vaccination and field visits, and show preparation, collect the relevant horse, location, and service details. Allow the clinic to review the request and confirm arrangements, scheduling, and applicable costs. |

### 3.7 Packages and Prices

**FR-P01:** The dashboard must allow the clinic to manage all prices and packages at any time.

**FR-P02:** A package may group one or more standalone services. Each package must have a primary service that determines the initial booking entry point and booking workflow. The package must also identify all included services, inclusions, features, conditions, price, currency, and applicable fees.

**FR-P03:** Price management must cover packages, package-to-service relationships, package inclusions, service prices, stallion service fees, transport fees, offers, discounts, and booking buttons associated with each package.

**FR-P04:** When a customer selects a package, the booking must retain the selected package, primary service, included services, and final booked price. The system must preserve these values if the package, included services, or public price changes later.

**FR-P05:** A package may be displayed on the Packages and Pricing page and on each related service page. A package must not display a booking action unless its primary service is confirmed as bookable.

**FR-P06:** Each service and package must display its cancellation, modification, and refund policy as supplied by the clinic.

**FR-P07:** When a visitor selects a package, the platform must open a package details view or page showing the package name, primary service, included services, features, conditions, price and currency, applicable fees, related service information, and cancellation, modification, and refund policy.

**FR-P08:** The package details view must provide a **Book This Package** action only when the primary service is confirmed as bookable. If the package requires clinic review before the final cost or schedule is confirmed, the action must be presented as a request action, such as **Request This Package**.

**FR-P09:** Selecting the package booking or request action must require customer sign-in, then collect the horse or horses and service-specific information required by the primary service. The customer must be able to provide the applicable appointment, requested date or duration, location, and other required details before reviewing the package, included services, and final cost.

**FR-P10:** After review, the customer must either proceed to the approved payment flow or submit the package request for clinic confirmation, according to the primary service's booking rules. The platform must show clear success, error, payment-failure, and clinic-review states.

### 3.8 Customer Account

| ID | Section | Description |
| --- | --- | --- |
| FR-C01 | Personal data | View and edit customer information. |
| FR-C02 | My Horses | Register, view, update, and select the customer's privately owned horses for services. Direct updates are allowed for private service records. |
| FR-C03 | My Bookings | List bookings and view the details of each booking. |
| FR-C04 | Service tracking | Display the service timeline described in Section 3.9. |
| FR-C05 | Upcoming appointments | View scheduled appointments. |
| FR-C06 | Payments and invoices | View payment history and download invoices. |
| FR-C07 | Notifications | Notify customers of booking, service, and payment status changes. |
| FR-C08 | Sign up and login | Support registration, login, and password recovery. |
| FR-C09 | Horse update requests | Allow customers to submit requests to publish an owned horse and to update an approved public horse listing. Private horse data may be updated directly for service use. An administrator must review and approve public-listing requests and all public-horse update requests before any public record is changed. |

### 3.9 Service Tracking

**FR-T01:** The customer must be able to follow the entire service lifecycle through a clear timeline. Each stage must show its status, date, and notes.

The proposed stages are:

1. Booking created
2. Booking confirmed
3. Payment received
4. Transport appointment set
5. Horse received
6. Horse on the way to the clinic
7. Horse arrived at the clinic
8. Veterinary examination completed
9. Insemination performed
10. Follow-up appointment
11. Pregnancy check result
12. Service completed or re-insemination recommended

**FR-T02:** Clinic staff must update stages from the dashboard by selecting a previously saved status or entering a custom text update. Customer-visible updates must be text-only and generate a notification through WhatsApp as the primary channel. The customer account must also display applicable in-website system notifications.

**FR-T03:** The proposed stages may be approved or modified for each service type. Stages that do not apply, such as transport stages, must be hidden.

**FR-T04:** The clinic decides which results are visible to customers. The platform must not contain prepared medical content created by the implementing company.

**FR-T05:** Do not attach images to service-status updates or customer notifications.

### 3.10 Payments

| ID | Requirement |
| --- | --- |
| FR-PY01 | Support online payment through a payment gateway selected by the client. |
| FR-PY02 | Support the payment methods selected by the clinic, subject to gateway support, including cards, mada, bank transfer, and cash on delivery. |
| FR-PY03 | Support full payments and installments through an external installment provider selected by the clinic. Installment eligibility is determined by the provider. The platform must not implement installment collection or servicing beyond the provider integration. |
| FR-PY04 | Integrate the selected digital invoicing system or provider after the accounting team confirms its requirements and process. Retain invoice records in the customer's account. |
| FR-PY05 | Show payment status to customers and administrators: pending, partially paid, paid, failed, or refunded. |
| FR-PY06 | Record payments and invoices according to requirements and processes confirmed by the clinic's accounting team. |
| FR-PY07 | Never store card data. Card data must be handled by the payment gateway. |

### 3.11 Admin Dashboard

**FR-A01:** The dashboard must provide professional tables, cards, statistics, and add/edit forms for the modules below.

| ID | Module | Functions |
| --- | --- | --- |
| FR-A02 | Customer management | View, search, edit, and suspend accounts. |
| FR-A03 | Services, packages, and prices | Add, edit, hide, and price services and packages. |
| FR-A04 | Stallions and mares | Manage data, photos, pedigrees, achievements, offspring, and status; review customer horse-detail update requests and requests to publish customer-owned horses. Apply only approved changes and listings. |
| FR-A05 | Booking management | Receive, confirm, reject, reschedule, and cancel bookings. |
| FR-A06 | Service status management | Manage service-specific tracking stages and saved status options; enter custom text updates and notes. |
| FR-A07 | Payments and invoices | Track payments and invoices. |
| FR-A08 | FLA Clinic News | Publish and edit news, announcements, and initiatives, including event and auction announcements. Educational articles and FAQs are postponed. |
| FR-A09 | Media Library | Independently upload, categorize, reorder, and manage photos and videos; associate horse videos with horse profiles. |
| FR-A10 | Appointments and regions | Configure appointment-based service working hours and 15-minute slots, and manage field-service regions. Do not configure a general daily service-capacity cap. |
| FR-A11 | Notifications | Send WhatsApp notifications as the primary channel and support confirmed in-website system notifications. Other channels require approval. |
| FR-A12 | Users and permissions | Support three administrative permission levels. The project team defines the exact roles and permissions. One person currently administers the website. |
| FR-A13 | Statistics | Report bookings, revenue, and most-requested services. |
| FR-A14 | Event and auction announcements | Publish informational announcements. Do not implement an online auction system or manage auction or sale operations and transactions. |

## 4. Technical Development

### 4.1 Frontend Development

| ID | Requirement |
| --- | --- |
| TC-F01 | Implement the approved design with Next.js as a working, responsive site. |
| TC-F02 | Implement menus, buttons, dialogs, forms, and required animations. |
| TC-F03 | Build organized, reusable components so pages and features can be added later without rebuilding the interface. |
| TC-F04 | Provide clear navigation to services and the booking system. |
| TC-F05 | Optimize page and image loading performance. |
| TC-F06 | Test compatibility with major browsers. |

### 4.2 Backend Development

| ID | Component | Description |
| --- | --- | --- |
| TC-B01 | Database | Use PostgreSQL to organize customer, booking, service, horse, pedigree, and payment data. |
| TC-B02 | Booking management | Implement booking management in NestJS, receive requests, save them, and make them available to staff for follow-up and management. |
| TC-B03 | APIs | Implement backend APIs with NestJS and securely connect the Next.js frontend to the server for correct data exchange. |
| TC-B04 | Data validation | Validate data before it is saved or processed. |
| TC-B05 | Permissions and authentication | Support login and permissions for each user category. |
| TC-B06 | Security | Apply basic measures to protect data and APIs and prevent unauthorized access. |
| TC-B07 | Scalable architecture | Allow services, booking types, reports, and permissions to be added later. |

## 5. Non-Functional Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-01 | Language | Fully support Arabic (RTL) and English (LTR), with easy switching and a remembered language preference. |
| NFR-02 | Compatibility | Work correctly on desktop, tablet, mobile, and major browsers. |
| NFR-03 | Performance | Optimize page and image loading through compression and deferred media loading. |
| NFR-04 | Security | Use HTTPS, protected sessions and passwords, encrypted password storage, common attack protections, and access controls. |
| NFR-05 | Scalability | Use component and API architectures that allow services, booking types, reports, and permissions to be added. |
| NFR-06 | Usability | Provide a clear, easy interface for visitors, customers, and administrators. |
| NFR-07 | Maintainability | Use organized, modifiable code and apply periodic security updates. |
| NFR-08 | Reliability | Save booking and payment data correctly and prevent data loss. |
| NFR-09 | Privacy | Publish a privacy policy and terms, and do not publish horse photos or names without owner consent. |
| NFR-10 | Editability | Allow the dashboard to edit prices, content, and services without developer involvement. |

## 6. Testing and Quality Assurance

| ID | Type | Scope |
| --- | --- | --- |
| QA-01 | Functional testing | Signed-in, service-specific booking; appointment slots; flexible boarding and teasing requests; horse records, update requests, and listing approval; tracking; dashboard; and comparison. |
| QA-02 | Interface testing | RTL and LTR directions, screen sizes, and interactions. |
| QA-03 | Compatibility testing | Major browsers and devices. |
| QA-04 | Performance testing | Page and image loading speed. |
| QA-05 | Security testing | Authentication, permissions, data protection, and API protection. |
| QA-06 | Booking and payment testing | Test unavailable slots, allowed overlapping stallion bookings, full and installment payments, payment failures and retries, and all success and error states. |
| QA-07 | Bug fixing | Fix defects found before delivery. |

## 7. Acceptance and Delivery Criteria

| ID | Stage | Acceptance Criterion |
| --- | --- | --- |
| AC-01 | Design | The client has provided written approval of the interactive prototype (UI-06). |
| AC-02 | Interface | All required pages work in Arabic and English on mobile and desktop. |
| AC-03 | Booking and payment | A signed-in customer can complete an approved service-specific booking flow, make the selected full or installment payment, and receive confirmation. |
| AC-04 | Tracking | Clinic staff can select a saved status or enter a text update, and the customer receives it through WhatsApp and applicable in-website system notifications. |
| AC-05 | Administration | An edited price, package, or service appears on the website after dashboard submission; a customer horse appears publicly only after clinic approval. |
| AC-06 | Launch | The site is published successfully on the configured domain and hosting with HTTPS enabled. |

## 8. Requirements Traceability Matrix

| Client Report Section | SRS Section | IDs |
| --- | --- | --- |
| Project understanding and clinic identity | 1 and 2 | G-1 to G-5 |
| UX/UI design | 3.1 | UI-01 to UI-07 |
| Services | 3.3 | FR-S01 to FR-S03 |
| Horses and comparison | 3.4 | FR-H01 to FR-H08 |
| Media gallery | 3.5 | FR-M01 to FR-M05 |
| Booking system | 3.6 | FR-B01 to FR-B12 |
| Packages and prices | 3.7 | FR-P01 to FR-P10 |
| Customer account | 3.8 | FR-C01 to FR-C09 |
| Service tracking | 3.9 | FR-T01 to FR-T05 |
| Payments | 3.10 | FR-PY01 to FR-PY07 |
| Admin dashboard | 3.11 | FR-A01 to FR-A14 |
| Technical development | 4 | TC-F01 to TC-B07 |
| Testing | 6 | QA-01 to QA-07 |
