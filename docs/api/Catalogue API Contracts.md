# Catalogue API Contracts

Status: Draft

This document defines the public read APIs required by the FLA Clinic catalogue screens in the Stitch project and the website structure. It does not define staff CRUD APIs, booking APIs, payment APIs, or customer-private horse APIs.

## Catalogue areas and screens

| Catalogue | List route | Detail route | API |
| --- | --- | --- | --- |
| Services | `/services` | `/services/{slug}` | `GET /api/services`, `GET /api/services/:slug` |
| Packages and pricing | `/packages` | `/packages/{slug}` | `GET /api/packages`, `GET /api/packages/:slug` |
| Stallions | `/stallions` | `/stallions/{slug}` | `GET /api/stallions`, `GET /api/stallions/:slug` |
| Mares | `/mares` | `/mares/{slug}` | `GET /api/mares`, `GET /api/mares/:slug` |
| Horse comparison | `/horses/compare` | n/a | `GET /api/horses/compare?ids=...` |
| Media Library | `/media` | `/media/{id}` | `GET /api/media`, `GET /api/media/:id` |
| FLA Clinic News | `/news` | `/news/{slug}` | `GET /api/news`, `GET /api/news/:slug` |

The APIs are separate. Do not create one generic catalogue response that mixes horses, services, packages, media, and news.

## Shared conventions

All public endpoints return only published records. Unpublished records, private customer horses, owner information, private clinical notes, and staff-only fields must not be returned.

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 0,
    "totalPages": 0
  }
}
```

Detail endpoints use `{ "data": {} }`. Errors use the existing application error format.

All bilingual content uses:

```json
{ "ar": "النص العربي", "en": "English text" }
```

`id` values are stable opaque identifiers. `slug` values are language-neutral route identifiers. Dates use ISO 8601. Prices use a decimal string and an explicit ISO currency code.

## Services

### `GET /api/services`

Supported query parameters: `category`, `bookable`, `page`, `pageSize`.

List response items are service cards:

```json
{
  "id": "service_001",
  "slug": "artificial-insemination",
  "category": {
    "id": "breeding-reproduction",
    "name": { "ar": "التلقيح والتكاثر", "en": "Breeding and reproduction" }
  },
  "name": { "ar": "التلقيح الاصطناعي", "en": "Artificial Insemination" },
  "summary": { "ar": "...", "en": "..." },
  "bookingMethod": "breeding_reproduction",
  "bookable": true,
  "requiresClinicConfirmation": true,
  "coverMedia": null
}
```

`GET /api/services/:slug` adds the full bilingual description, media, booking steps, relevant horse roles, prices, and policies supplied by the clinic. Breeding packages are returned by the separate package catalogue and must not be modeled as services or nested under a service. The current bilingual catalogue and booking groups are recorded in the SRS and the Clinic Service Catalogue Update dated 25 December 2026; unresolved values remain unpublished pending confirmation.

### Staff service editing

- `POST /api/staff/services` accepts the URL slug, names and descriptions in both languages, optional pricing and policy fields, and the configured booking method. It creates an unpublished service with booking disabled.
- `PUT /api/staff/services/:slug` saves existing service content, price and publication settings.
- `PATCH /api/staff/services/:slug/booking` accepts `{"bookable": true}` or `false` to change booking availability independently of publication. Enabling booking requires a published service and a compatible workflow. Direct appointments require a configured price and currency.

## Packages and pricing

### `GET /api/packages`

Supported query parameters: `service`, `category`, `page`, `pageSize`.

```json
{
  "id": "package_001",
  "slug": "standard-ai",
  "name": { "ar": "الباقة الأساسية", "en": "Standard Package" },
  "description": { "ar": "...", "en": "..." },
  "inclusions": [{ "ar": "محاولتان لفرس واحدة؛ متابعة بالسونار وإبر التبويض والتلقيح وفحص تأكيد الحمل", "en": "Two attempts for one mare; ultrasound monitoring, ovulation injections, breeding/insemination, and pregnancy confirmation" }],
  "features": [],
  "price": { "amount": "2500.00", "currency": "SAR" },
  "offer": null,
  "conditions": { "ar": "...", "en": "..." },
  "requestable": true,
  "requiresClinicReviewBeforePayment": true,
  "bookingMethod": "package_request"
}
```

The two current breeding packages are separate catalogue items and require a clinic-reviewed request before payment. Do not require a `primaryService` relationship for these packages and do not model breeding method or semen type as standalone services. Public catalogue changes must not alter prices already copied into bookings. Direct appointment services may accept payment after slot selection; clinic-reviewed and flexible-duration requests must not accept payment until the clinic has reviewed the request and issued a final payment request.

## Stallions and mares

### `GET /api/stallions` and `GET /api/mares`

Supported query parameters: `q`, `breed`, `color`, `status`, `page`, `pageSize`. The mare endpoint may additionally filter by `embryoTransferRole`.

List responses contain card fields only:

```json
{
  "id": "horse_001",
  "slug": "al-faisal",
  "type": "stallion",
  "name": { "ar": "الفيصل", "en": "Al Faisal" },
  "breed": { "ar": "العربي", "en": "Arabian" },
  "age": 8,
  "color": { "ar": "كستنائي", "en": "Chestnut" },
  "height": 155,
  "status": "available_for_service",
  "featuredImage": { "url": "/media/al-faisal.jpg", "alt": { "ar": "...", "en": "..." } },
  "serviceFees": [],
  "availableServiceCount": 2
}
```

`GET /api/stallions/:slug` and `GET /api/mares/:slug` add specifications, gallery media, uploaded video files, pedigree, achievements, offspring where applicable, available services, and linked prices.

Common horse profile fields:

```json
{
  "specifications": { "ar": "...", "en": "..." },
  "pedigree": { "generations": 5, "sire": null, "dam": null },
  "achievements": [],
  "services": [],
  "videos": []
}
```

Pedigree responses must not exceed five generations. Horse videos are uploaded files attached to the profile; external video embeds and links are not supported.

Mare-only fields:

```json
{
  "productionRecord": [],
  "embryoTransfer": { "isInProgram": true, "role": "donor" },
  "status": "available_for_service"
}
```

Allowed mare statuses are `available_for_sale`, `available_for_service`, and `display_only`. `available_for_sale` is informational only and does not create an online sales API.

## Horse comparison

### `GET /api/horses/compare?ids=horse_001,horse_002`

Rules:

- Accept two or three horse IDs.
- All selected horses must have the same `type`.
- Return only public published horses.
- Return comparison fields: photo, bilingual name, breed, age, color, height, pedigree summary, achievements, available services, status, and stallion service fees where applicable.

Invalid type combinations, inaccessible horses, or unsupported counts return `400`.

## Media Library

### `GET /api/media`

Supported query parameters: `type`, `category`, `horseId`, `page`, `pageSize`.

```json
{
  "id": "media_001",
  "type": "video",
  "title": { "ar": "...", "en": "..." },
  "description": { "ar": "...", "en": "..." },
  "fileUrl": "/uploads/media/training.mp4",
  "thumbnailUrl": "/uploads/media/training-thumb.jpg",
  "category": "horse",
  "horseId": "horse_001",
  "publishedAt": "2026-12-21T10:00:00Z"
}
```

The Media Library is independent from News and is not limited to horse-linked media. Every media item may be an independent clinic/general item with `horseId: null`, or may be associated with one horse through `horseId`. This applies to both photos and videos.

When `horseId` is present, the same approved media record may be returned by both `GET /api/media` and the relevant `GET /api/stallions/:slug` or `GET /api/mares/:slug` response. The horse profile must not require the media to be duplicated as a second file or database record. A horse photo or video may therefore appear in both the Media Library and that horse's profile. Media linked to a horse must respect owner consent and publication approval.

When `horseId` is null, the media remains available only through the Media Library (or another approved public content surface); it is not shown on a horse profile. File size, storage limits, and final presentation details remain open until confirmed.

## FLA Clinic News

### `GET /api/news`

Supported query parameters: `type`, `page`, `pageSize`.

```json
{
  "id": "news_001",
  "slug": "clinic-event-2026",
  "type": "event",
  "title": { "ar": "فعالية العيادة", "en": "Clinic Event" },
  "summary": { "ar": "...", "en": "..." },
  "coverImage": { "url": "/uploads/news/event.jpg", "alt": { "ar": "...", "en": "..." } },
  "publishedAt": "2026-12-21T10:00:00Z"
}
```

`GET /api/news/:slug` adds bilingual body content and media. Allowed informational types include `news`, `event`, `auction_announcement`, and `sale_announcement`. Auction bidding, online auction, and sales transactions are out of scope.

## Access and publication rules

These public reads may be accessed by visitors and signed-in customers. Staff write endpoints require role-based authorization and are outside this document. Clinic-owned catalogue horses are public when published. Customer-owned horses remain private unless the clinic approves a separate public-listing request; later public changes require another approved update request.

## Open decisions that block final implementation

- Final service names, categories, and bookable services.
- Whether Embryo Transfer is standalone.
- Whether Teasing is independent from Boarding.
- Exact catalogue filters and horse attributes supplied by the clinic.
- Media file sizes, storage limits, and presentation method.
- Final prices, fees, offers, conditions, and cancellation policies.