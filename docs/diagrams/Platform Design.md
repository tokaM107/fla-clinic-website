# Clinic FLA Platform Design

**Version:** 1.1 initial version, Later modified by toka and Alaa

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
    NOTIFY[Email and notification services]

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
    SEC --> NOTIFY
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
   - Email provider
   - External notification providers

All user classes access application functions through the frontend. The frontend communicates with the backend over secured APIs. The backend is the only application layer that connects directly to the database and external payment or notification services.

## 2. Users and Permissions

```mermaid
flowchart LR
    V[Visitor]
    C[Customer]
    T[Clinic team]
    A[System administrator]

    V --> C
    C --> T
    T --> A

    V --- V1[Browse services<br/>View horses and pedigrees<br/>Compare horses<br/>Read articles and view media]
    C --- C1[Book and pay<br/>Track services<br/>Manage horses and bookings<br/>View invoices and alerts]
    T --- T1[Manage bookings and status<br/>Manage services and prices<br/>Manage horses and content<br/>Manage customers]
    A --- A1[Manage users and roles<br/>Manage all dashboard areas]
```

The permission model is additive:

- Customer permissions include visitor permissions.
- Clinic team permissions include operational booking, customer, horse, service, and content management.
- System administrator permissions include system-wide role and permission management.

## 3. Booking Flow

```mermaid
flowchart TD
    START[Start booking]
    SERVICE[Choose service]
    HORSE[Choose horse<br/>if required]
    PACKAGE[Choose package]
    LOCATION[Set horse location<br/>transport or delivery only]
    SLOT[Choose available appointment]
    REVIEW[Review details and cost]
    PAYMENT[Process payment]
    CHECK{Payment successful?}
    CONFIRM[Create confirmed booking]
    TRACK[Start service tracking]
    ERROR[Show payment error<br/>and retry options]

    START --> SERVICE
    SERVICE --> HORSE
    HORSE --> PACKAGE
    PACKAGE --> LOCATION
    LOCATION --> SLOT
    SLOT --> REVIEW
    REVIEW --> PAYMENT
    PAYMENT --> CHECK
    CHECK -->|Yes| CONFIRM
    CONFIRM --> TRACK
    CHECK -->|No| ERROR
    ERROR --> PAYMENT
```

The horse and location stages are optional and depend on the selected service. A confirmed booking is created only after successful payment, unless the clinic has approved a different payment or confirmation workflow.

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

## 5. Entity Relationship Model

```mermaid
erDiagram
    CUSTOMER ||--o{ HORSE : owns
    CUSTOMER ||--o{ BOOKING : creates
    CUSTOMER ||--o{ PAYMENT : makes

    SERVICE ||--o{ PACKAGE : offers
    SERVICE ||--o{ BOOKING : selected_for
    HORSE ||--o{ BOOKING : included_in
    PACKAGE ||--o{ BOOKING : selected_for

    BOOKING ||--o{ PAYMENT : has
    BOOKING ||--o{ TRACKING_STEP : has

    HORSE ||--o{ ACHIEVEMENT : has
    HORSE }o--o{ HORSE : sire_or_dam

    CUSTOMER {
        string name
        string phone
        string email
        string language
        string password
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
        datetime appointment
        string location
        number cost
        string package
    }

    PAYMENT {
        number amount
        string method
        string status
        string invoice
    }

    TRACKING_STEP {
        string stage
        string status
        datetime date
        string notes
    }

    ACHIEVEMENT {
        number year
        string placing
        string body
        string podium_photo
    }
```

### Key Relationships

- A customer may own multiple horses.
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
    subgraph Hosting["Hostinger hosting - topology to be confirmed"]
        WEB[Next.js public site<br/>Customer and staff interfaces]
    end
    subgraph API["Application hosting"]
        SERVER[NestJS APIs]
    end
    DB[(PostgreSQL)]
    PAY[Payment gateway]
    MAIL[Email provider]

    USERS -->|HTTPS| WEB
    WEB -->|Secured APIs| SERVER
    SERVER --> DB
    SERVER --> PAY
    SERVER --> MAIL
```
