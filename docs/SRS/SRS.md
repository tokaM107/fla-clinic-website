# Software Requirements Specification (SRS)

## Clinic FLA Veterinary Clinic Platform

**Version:** 1.2 — Reviewed and Updated by Ghada

**Date:** 18 December 2026

**Status:** Under review; not yet fully accepted

**Language:** English

**Source:** Scope of Work and Technical Plan report (FLA Clinic report)

**Update note:** Requirements updated following the clinic meeting held on 15 December 2026.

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

### 2.5 Assumptions and Dependencies

- The client provides the content, logo, visual identity, and data on time.
- The client selects the online payment gateway and payment methods before implementation.
- The client is responsible for obtaining horse owners' consent to publish their horses' photos and names.
- Required content and configuration inputs are listed in the separate [Client Information Checklist](Client%20Information%20Checklist.md).
- The expected seasonal volume is approximately 400 horses/customers from November through June. This is a planning estimate, not a guaranteed volume or performance service level, and demand may grow after launch.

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
- Stallions
- Mares
- Horse profile
- Horse comparison
- Media gallery
- FLA Clinic News, including event and auction announcements
- Articles, which may be deferred or omitted from the initial release
- About us
- Booking
- Customer account
- Contact us
- FAQ
- Privacy policy
- Terms and conditions

### 3.3 Services Section

**FR-S01:** The site must list the following services. Each service must have a detail page containing a description, photos, videos, packages, prices, and a booking button.

| # | Service |
| --- | --- |
| 1 | Natural Breeding |
| 2 | Artificial Insemination |
| 3 | Semen services: Fresh / Chilled / Frozen |
| 4 | Semen collection and analysis |
| 5 | Embryo Transfer |
| 6 | Pregnancy checks and follow-up |
| 7 | Veterinary and reproductive examinations |
| 8 | Horse transport and delivery |
| 9 | Vaccination and field visits in areas covered by the clinic |
| 10 | Boarding and teasing |
| 11 | Show preparation for beauty contests, with details and packages decided by the clinic |

**FR-S02:** The website may display informational announcements about events and auctions in FLA Clinic News. The platform must not implement an online auction system or manage auction or sale operations and transactions.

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

**FR-H08:** Stallions and mares presented in the clinic catalogue are clinic-owned. A customer may request that their own horse be displayed. The clinic must review and approve the request before the horse is published. Customer registration of a horse for service does not automatically publish that horse in the public catalogue.

### 3.5 Media Gallery

| ID | Requirement |
| --- | --- |
| FR-M01 | Show photos of horses and clinic media. Show general clinic videos in FLA Clinic News. |
| FR-M02 | Attach videos about an individual horse, including achievements and events, to that horse's profile. |
| FR-M03 | Allow dashboard users to upload, delete, reorder, and link media to horses, services, or FLA Clinic News. |
| FR-M04 | Horse videos must be uploaded as files. Do not use YouTube embeds, external video links, or on-site video players. The approved presentation method for these files remains to be confirmed. |
| FR-M05 | Plan storage for an initial estimate of 25-30 horses with 1-2 video files per horse. Confirm video sizes, formats, and storage limits before deployment. |

### 3.6 Booking System

**FR-B01:** A customer must be signed in to book or make a reservation. Each service must use its own booking flow, showing only the fields and steps that apply:

1. Choose the service.
2. Choose the stallion or mare, when needed.
3. Choose the package.
4. Set the horse's location for transport or delivery, when needed.
5. Choose an available appointment or request a flexible date and duration, as applicable to the service.
6. Review the booking details and cost.
7. Proceed to payment.

| ID | Requirement |
| --- | --- |
| FR-B02 | Design clear success and error states for booking submission, validation failures, and payment issues. |
| FR-B03 | Receive and save booking requests, then make them available to clinic staff for follow-up and management. |
| FR-B04 | Validate booking data before it is saved or processed. |
| FR-B05 | Display each step according to the selected service. For example, location should appear only for transport or delivery. |
| FR-B06 | For consultations, use clinic-configured working hours and 15-minute appointment slots. A slot that is unavailable must not be bookable; it may be hidden or shown as unavailable. |
| FR-B07 | For boarding and teasing, allow the customer to request a flexible date and duration. Do not reject these bookings because of a fixed appointment-slot conflict; the clinic expects to receive horses at any time. |
| FR-B08 | Allow multiple mares to be booked with the same stallion for overlapping times. A stallion booking alone must not create an availability conflict. |
| FR-B09 | Do not assume or enforce a mare booking-conflict rule until the clinic clarifies it. Record the rule as an open decision. |
| FR-B10 | Apply the clinic's booking confirmation requirements and response time. Service-specific steps and any additional capacity rules must be based on clinic-approved workflows. |

### 3.7 Packages and Prices

**FR-P01:** The dashboard must allow the clinic to manage all prices and packages at any time.

**FR-P02:** Price management must cover packages, package inclusions, service prices, stallion service fees, transport fees, offers, discounts, and booking buttons associated with each package.

**FR-P03:** Each service must display its cancellation, modification, and refund policy as supplied by the clinic.

### 3.8 Customer Account

| ID | Section | Description |
| --- | --- | --- |
| FR-C01 | Personal data | View and edit customer information. |
| FR-C02 | My Horses | Register and manage the customer's horses and their details for services. |
| FR-C03 | My Bookings | List bookings and view the details of each booking. |
| FR-C04 | Service tracking | Display the service timeline described in Section 3.9. |
| FR-C05 | Upcoming appointments | View scheduled appointments. |
| FR-C06 | Payments and invoices | View payment history and download invoices. |
| FR-C07 | Notifications | Notify customers of booking, service, and payment status changes. |
| FR-C08 | Sign up and login | Support registration, login, and password recovery. |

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

**FR-T02:** Clinic staff must update stages from the dashboard by selecting a predefined status or entering a text update. Customer-visible updates must be text-only and generate a notification through WhatsApp as the primary channel.

**FR-T03:** The proposed stages may be approved or modified for each service type. Stages that do not apply, such as transport stages, must be hidden.

**FR-T04:** The clinic decides which results are visible to customers. The platform must not contain prepared medical content created by the implementing company.

**FR-T05:** Do not attach images to service-status updates or customer notifications.

### 3.10 Payments

| ID | Requirement |
| --- | --- |
| FR-PY01 | Support online payment through a payment gateway selected by the client. |
| FR-PY02 | Support the payment methods selected by the clinic, subject to gateway support, including cards, mada, bank transfer, and cash on delivery. |
| FR-PY03 | Support both full payment and installment payments. Installment schedules, eligibility, and terms must follow clinic and accounting approval. |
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
| FR-A04 | Stallions and mares | Manage data, photos, pedigrees, achievements, offspring, and status; review and approve customer requests to publish horses. |
| FR-A05 | Booking management | Receive, confirm, reject, reschedule, and cancel bookings. |
| FR-A06 | Service status management | Update timeline stages and add notes. |
| FR-A07 | Payments and invoices | Track payments and invoices. |
| FR-A08 | FLA Clinic News and content | Publish and edit clinic news, general clinic videos, and event/auction announcements. Article publishing is optional for the initial release. |
| FR-A09 | Media library | Upload, link, reorder, and manage photos and videos. |
| FR-A10 | Appointments and regions | Configure working hours, daily capacity, and field-service regions. |
| FR-A11 | Notifications | Send customer notifications through WhatsApp as the primary channel; other channels require confirmation. |
| FR-A12 | Users and permissions | Support three levels of administration. One person currently administers the website. The clinic must confirm role names and permissions. |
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
| QA-01 | Functional testing | Signed-in, service-specific booking; consultation slots; flexible boarding and teasing requests; horse records and listing approval; tracking; dashboard; and comparison. |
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
| AC-04 | Tracking | Clinic staff can select a predefined status or enter a text update, and the customer receives the approved update through WhatsApp. |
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
| Booking system | 3.6 | FR-B01 to FR-B10 |
| Packages and prices | 3.7 | FR-P01 to FR-P03 |
| Customer account | 3.8 | FR-C01 to FR-C08 |
| Service tracking | 3.9 | FR-T01 to FR-T05 |
| Payments | 3.10 | FR-PY01 to FR-PY07 |
| Admin dashboard | 3.11 | FR-A01 to FR-A14 |
| Technical development | 4 | TC-F01 to TC-B07 |
| Testing | 6 | QA-01 to QA-07 |
