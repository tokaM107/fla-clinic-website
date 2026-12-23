# Clinic FLA Platform Design

**Version:** 1.3 — Updated following the consolidated project requirements

**Date:** 18 December 2026

**Status:** Under review; not yet fully accepted

**Technology baseline:** Next.js frontend, NestJS backend APIs, and PostgreSQL database

**Hosting baseline:** Hostinger is the intended hosting provider. The final deployment topology, server configuration, and deployment method are not yet confirmed.

This document describes the platform architecture and core workflows derived from the Software Requirements Specification. It is supplemental to the SRS and does not replace individual requirements.

## 1. System Architecture

The backend is the central integration point between users, stored data, payments, and notifications.

```mermaid
flowchart TB
    V[Visitor]
    C[Registered customer]
    ST[Clinic team]
    SA[System administrator]

    subgraph Frontend["Frontend - Next.js"]
        PUB[Public bilingual website<br/>RTL / LTR]
        CUSTOMER[Customer account]
        ADMIN[Admin dashboard]
    end

    subgraph Backend["Backend - NestJS APIs"]
        AUTH[Authentication and permissions]
        BOOK[Booking management]
        VALID[Data validation]
        SEC[Security controls]
    end

    DB[(PostgreSQL database)]
    PAY[Online payment gateway]
    INSTALL[External installment provider]
    NOTIFY[Customer notification handling]
    WA[WhatsApp provider<br/>Primary channel]
    INAPP[In-website system notifications]

    V --> PUB
    C --> PUB
    C --> CUSTOMER
    ST --> ADMIN
    SA --> ADMIN

    PUB --> AUTH
    CUSTOMER --> AUTH
    ADMIN --> AUTH
    AUTH --> BOOK
    AUTH --> VALID
    AUTH --> SEC
    BOOK --> DB
    VALID --> DB
    SEC --> DB
    BOOK --> PAY
    SEC --> PAY
    PAY --> INSTALL
    BOOK --> NOTIFY
    NOTIFY --> WA
    NOTIFY --> INAPP
    INAPP --> DB
```

### Architecture Layers

1. **Users**
   - Visitors
   - Registered customers
   - Clinic staff
   - System administrators

2. **Frontend**
   - Responsive public website
   - RTL and LTR localization
   - Customer account
   - Admin dashboard
   - Horse profiles, pedigree views, and comparison
   - Services and booking flows
   - Independent Media Library
   - FLA Clinic News

3. **Backend**
   - Authentication and authorization
   - Booking and service management
   - Data validation
   - Payment integration
   - Notification services
   - Security controls

4. **Data and external systems**
   - Database
   - Payment gateway
   - Email provider, if later approved
   - WhatsApp notification provider as the primary customer channel
   - Other notification providers, if later approved

All user classes access application functions through the frontend. The frontend communicates with the backend over secured APIs. The backend is the only application layer that connects directly to the database and external payment or notification services.

## 2. Users and Permissions

```mermaid
flowchart LR
    V[Visitor]
    C[Customer]
    T[Clinic team]
    A[System administrator]

    V --> V1[Browse services<br/>View horses and pedigrees<br/>Compare horses<br/>Read FLA Clinic News]
    C --> C1[Sign in to book and pay<br/>Track horses at the clinic<br/>Request horse detail changes<br/>Manage bookings]
    T --> T1[Manage bookings and status<br/>Manage services and prices<br/>Manage horses and content<br/>Manage customers]
    A --> A1[Manage users and roles<br/>Manage all dashboard areas]
```

The permission model is additive:

- Customer permissions include visitor permissions.
- Clinic team permissions include operational booking, customer, horse, service, and content management.
- The admin dashboard must support three administrative levels. The project team defines the exact roles and permissions; one person currently administers the website.
- Customers must sign in before booking. They can register their horses for services; those records are not automatically public.
- Customers may directly add and update their private horse records for service use.
- Public stallion and mare catalogue records are clinic-owned or separately approved customer-owned public listings.
- A customer-owned horse requires a publication request and clinic review before it is added to the public catalogue.
- After public approval, customers cannot directly edit the public listing. Every proposed public-detail change requires a separate review-and-approval update request.

## 3. Booking Flow

```mermaid
flowchart TD
    START[Start booking]
    LOGIN[Sign in or register]
    SERVICE[Choose service]
    MODE{Selected service}
    APPOINTMENT[Choose an available<br/>15-minute appointment slot]
    BREEDING[Provide relevant mare,<br/>stallion, or both]
    BOARDING[Request flexible start date<br/>and duration for boarding/teasing]
    REQUEST[Submit horse, location,<br/>and service details]
    CLINIC_REVIEW[Clinic confirms arrangements,<br/>schedule, and applicable costs]
    HORSE[Choose horse<br/>if required]
    PACKAGE[Choose package]
    LOCATION[Set horse location<br/>transport or delivery only]
    REVIEW[Review details and cost]
    PAYMENT[Choose full or installment<br/>payment and pay]
    CHECK{Payment successful?}
    CONFIRM[Create confirmed booking]
    TRACK[Start service tracking]
    ERROR[Show payment error<br/>and retry options]

    START --> LOGIN
    LOGIN --> SERVICE
    SERVICE --> MODE
    MODE -->|Appointment-based| APPOINTMENT
    MODE -->|Breeding and reproduction| BREEDING
    MODE -->|Flexible-duration| BOARDING
    MODE -->|Request-based| REQUEST
    APPOINTMENT --> HORSE
    BREEDING --> HORSE
    BOARDING --> HORSE
    HORSE --> PACKAGE
    PACKAGE --> LOCATION
    LOCATION --> REVIEW
    REQUEST --> CLINIC_REVIEW
    CLINIC_REVIEW --> REVIEW
    REVIEW --> PAYMENT
    PAYMENT --> CHECK
    CHECK -->|Yes| CONFIRM
    CONFIRM --> TRACK
    CHECK -->|No| ERROR
    ERROR --> PAYMENT
```

The four booking-method groups shown are proposed workflow groupings only. They do not change the website's service categories or merge individually listed services. Their service mappings and flows require clinic review and approval before backend implementation. Customers must create an account and sign in. Appointment-based services use clinic-configured working hours and 15-minute slots; unavailable slots cannot be booked. Boarding and teasing use flexible requested dates and durations rather than fixed appointment slots. For request-based services, the clinic reviews the request and confirms arrangements, scheduling, and applicable costs. There is no general daily service-capacity limit; only clinic-approved service-specific restrictions apply. Full and installment payments are supported, with installment eligibility determined by the selected external provider.

For breeding and reproduction services, collect information about the mare, stallion, or both as applicable; clinic confirmation may be required. Overlapping bookings for the same stallion are allowed. The clinic has not yet clarified how conflicts involving mares should be handled; do not infer a mare-conflict rule. Whether teasing is booked independently or as part of boarding must also be confirmed.

## 4. Service Tracking

```mermaid
stateDiagram-v2
    [*] --> BookingCreated
    BookingCreated --> BookingConfirmed
    BookingConfirmed --> PaymentReceived
    PaymentReceived --> TransportAppointmentSet
    TransportAppointmentSet --> HorseReceived
    HorseReceived --> HorseOnWay
    HorseOnWay --> HorseArrived
    HorseArrived --> ExaminationDone
    ExaminationDone --> InseminationPerformed
    InseminationPerformed --> FollowUpAppointment
    FollowUpAppointment --> PregnancyCheckResult
    PregnancyCheckResult --> Completed
    PregnancyCheckResult --> ReInseminationRecommended
    Completed --> [*]
    ReInseminationRecommended --> [*]
```

Clinic staff update applicable stages from the dashboard. Optional stages, such as transport stages, are hidden when they do not apply to a service.

Updates are text-only. Staff may select a saved status or enter a custom text update. Customer notifications use WhatsApp as the primary channel and applicable in-website system notifications are also shown in the customer account. Image attachments are not supported for these updates.

## 5. Entity Relationship Model

```mermaid
erDiagram
    CUSTOMER o|--o{ HORSE : registers
    CUSTOMER ||--o{ BOOKING : creates
    CUSTOMER ||--o{ PAYMENT : makes
    CUSTOMER ||--o{ HORSE_UPDATE_REQUEST : submits

    SERVICE ||--o{ PACKAGE : offers
    SERVICE ||--o{ BOOKING : selected_for
    HORSE ||--o{ BOOKING : included_in
    PACKAGE ||--o{ BOOKING : selected_for

    BOOKING ||--o{ PAYMENT : has
    BOOKING ||--o{ TRACKING_STEP : has

    HORSE ||--o{ ACHIEVEMENT : has
    HORSE ||--o{ MEDIA_ASSET : has
    HORSE ||--o{ HORSE_UPDATE_REQUEST : receives
    SERVICE ||--o{ MEDIA_ASSET : uses
    HORSE }o--o{ HORSE : sire_or_dam

    CUSTOMER {
        string name
        string phone
        string email
        string language
        string auth_identity_id
    }

    HORSE {
        string name
        string type
        string breed
        string color
        number age
        string sire
        string dam
        string status
        string ownership_scope
        string listing_approval_status
        number pedigree_generations
    }

    SERVICE {
        string name_ar
        string name_en
        string description
        string status
    }

    PACKAGE {
        string name
        number price
        string inclusions
    }

    BOOKING {
        string status
        datetime requested_start
        datetime requested_end
        string location
        number cost
        string package
        string booking_mode
    }

    PAYMENT {
        number amount
        string method
        string status
        string invoice
    }

    HORSE_UPDATE_REQUEST {
        string proposed_changes
        string status
        datetime submitted_at
        string reviewed_by
    }

    TRACKING_STEP {
        string stage
        string status
        datetime date
        string notes
    }

    MEDIA_ASSET {
        string file_reference
        string media_type
        string context
    }

    ACHIEVEMENT {
        number year
        string placing
        string body
        string podium_photo
    }
```

### Key Relationships

- A customer may register and directly update multiple private horses for services; clinic-owned catalogue horses do not require a customer owner.
- Customer-owned horses requested for public display require clinic approval as a separate publication action.
- Publicly approved customer-owned horse records require a separate approved update request for any subsequent public-detail changes.
- Pedigree information is limited to five generations.
- A customer may create multiple bookings.
- A booking links to one service, one applicable horse, and one package.
- A booking may have multiple payments and tracking steps.
- A service may contain multiple packages.
- A horse may have multiple achievements.
- The sire and dam links use horse records to form the pedigree tree.

## 6. Deployment View

```mermaid
flowchart TB
    USERS[Browser users]
    subgraph Hosting["Hostinger intended provider - deployment topology to be confirmed"]
        WEB[Next.js public site<br/>Customer and staff interfaces]
        SERVER[NestJS APIs]
        DB[(PostgreSQL)]
    end
    PAY[Payment gateway]
    INSTALL[External installment provider]
    INVOICE[Digital invoicing system/provider]
    WA[WhatsApp notification provider]

    USERS -->|HTTPS| WEB
    WEB -->|Secured APIs| SERVER
    SERVER --> DB
    SERVER --> PAY
    SERVER --> INSTALL
    SERVER --> INVOICE
    SERVER --> WA
```

The final Hostinger plan, service placement, storage approach for uploaded horse videos, and deployment method remain undecided. Installment eligibility is determined by the external provider; the project does not manage or collect installments. The clinic expects approximately 25-30 horses with 1-2 uploaded video files per horse; confirm file sizes and storage requirements before deployment.
