# Clinic FLA Platform - Open Questions

**Compiled:** 18 December 2026; updated 28 December 2026
**Status:** Open items compiled from the 15 December clinic meeting and clinic catalogue updates received through 28 December 2026. This is a decision register, not a replacement for the SRS.

Use this register for decisions that still need an answer. Record the decision and date when resolved, then update the relevant requirement, design, checklist, or delivery plan. Items owned by the project team are implementation decisions, not clinic questions.

## Booking and Operations

| ID | Open question | Known context | Decision owner |
| --- | --- | --- | --- |
| OQ-01 | What rule should determine booking conflicts involving mares, and which cases should block a booking? | Overlapping bookings for the same stallion are allowed. The mare-conflict process has not been clarified; do not enforce an assumed rule. | Clinic operations |
| OQ-02 | What working hours apply to consultations and any other approved appointment-based services? Should unavailable 15-minute slots be hidden or shown as unavailable? | The meeting confirmed clinic-defined working hours and 15-minute slots for consultations. Applying the same rule to the other proposed appointment-based services awaits approval. Unavailable slots must not be bookable. | Clinic operations |
| OQ-03 | Does the clinic approve the updated internal workflow mappings and request/payment flows recorded on 28 December 2026, and what additional fields or steps are required? | The update separates two packages from three direct appointment services, six clinic-reviewed service requests, and three flexible-duration requests. These mappings are internal and are not public service categories. Direct appointments are paid after slot selection; other request types require clinic review and a clinic-issued final payment request before payment. | Clinic operations |
| OQ-04 | For each service, which horse or horses must be provided, attend the clinic, or be transported, and what location or field-service details are required? | Customers provide horse information when a service needs it. Exact requirements vary by service and remain to be confirmed. | Clinic operations |
| OQ-05 | Who updates each service-tracking stage, which exact statuses/stages apply to each service, and which updates or results may customers see? | Staff may select a predefined status or enter text. Updates are text-only, with no images. WhatsApp is the primary customer channel. | Clinic operations |
| OQ-06 | What permissions belong to each of the three administrative levels, and who will be assigned as the initial website administrator? | The project team defines the three levels. One person currently administers the website. | Project team |
| OQ-07 | What fields and review steps are required for customer-owned horse public-listing requests and public horse-detail update requests? | Customers may add and update their private horse records directly for service use. Adding a horse to the public catalogue requires clinic approval. Once published, future public-detail changes require a separate administrator-approved update request. Clinic-owned horses form the public catalogue. | Project team and clinic management |

## Payments and Notifications

| ID | Open question | Known context | Decision owner |
| --- | --- | --- | --- |
| OQ-08 | Which payment gateway and payment methods will be used, and what currency, fees, settlement, refund, and tax rules apply? | The clinic will select the gateway. Full and installment payments must be supported. | Clinic management and finance |
| OQ-09 | Which external installment provider will the clinic select, and what integration details, transaction statuses, and test access will it provide? | The provider determines eligibility and handles installment collection. The project team integrates it but does not manage or collect installments. | Clinic management and technical team |
| OQ-10 | Which digital invoicing system/provider should be integrated, and what invoice fields, issuance rules, and accounting or ZATCA workflow are required? | The accounting team will define the digital invoicing requirements and process before technical integration. | Accounting team |
| OQ-11 | Which WhatsApp account/provider and message templates should be used, and which notification events should appear in the customer account? | WhatsApp is the primary channel. In-website system notifications are confirmed; provider/account details and exact event coverage remain unconfirmed. | Clinic management and technical team |

## Content and Media

| ID | Open question | Known context | Decision owner |
| --- | --- | --- | --- |
| OQ-12 | What video formats, maximum file sizes, quality, and storage limits should be supported, and how should customers access uploaded horse videos without an on-site player? | Horse videos are uploaded as files and attached to horse profiles. YouTube embeds, external video links, and on-site video players are not to be used. Plan for about 25-30 horses with 1-2 videos per horse. | Clinic and technical team |
| OQ-13 | Which general clinic videos, news, announcements, and initiatives are ready for FLA Clinic News? | FLA Clinic News includes news, announcements, and initiatives. General clinic videos may appear there. Educational articles, FAQs, and general educational content are postponed. The platform will not manage auctions or sales. | Clinic content owner |

## Catalogue and Design Approval

| ID | Open question | Known context | Decision owner |
| --- | --- | --- | --- |
| OQ-14 | What are the final service names and catalogue categories, which services are bookable, and what precisely does “التشبية” mean operationally? | The 28 December update lists “التشبية” as one clinic-reviewed service with Fresh/Frozen options depending on stallion availability. It lists Embryo Transfer as a clinic-reviewed request and excludes veterinary examination, vaccinations, and field visits from the current bookable catalogue. | Clinic team |
| OQ-18 | What is the confirmed uterine lavage price and does it vary by case or lavage size? | The update lists SAR 200–250 and also records SAR 350 as a reported price; antibiotics are separate. Do not publish one final price until confirmed. | Clinic and finance |
| OQ-19 | What period is covered by the SAR 1,800 Boarding and Monitoring price and the SAR 2,200 Mare and Foal Boarding price? | Both prices are listed, but the covered period is not confirmed. | Clinic and finance |
| OQ-20 | Which semen types are included in the standard Two-Attempt Breeding Package, and what is the expiry period for the two attempts in each package? | Package details describe natural/artificial breeding and mention fresh/chilled options; the clinic must confirm the exact options and validity period. | Clinic operations |
| OQ-21 | Is the horse transport local-price area Al Rahmaniyah or Janadriyah, and how should distance outside that area be measured? | The 28 December update says Al Rahmaniyah; an earlier service description says Janadriyah. The listed outside rate is SAR 3/km. | Clinic operations and finance |
| OQ-22 | What exactly is included and excluded in the SAR 8,000 Embryo Transfer price? | Confirm donor mare breeding fees, recipient mare/“الشبوات”, and medication. Wording about “الشبوات” in the latest text is ambiguous. | Clinic and finance |
| OQ-23 | Is ultrasound monitoring every 6–12 hours required for all Frozen Semen Two-Attempt Package cases? | The interval is included in the supplied description as an explanation of the package price; confirm it as clinic policy before presenting it as a universal requirement. | Clinic operations |
| OQ-24 | Are the three direct appointment services subject to the existing 15-minute consultation slot rule and configured clinic working hours? | The latest update confirms appointment selection and direct payment, but does not specify slot length or hours. | Clinic operations |
| OQ-15 | Which revised UI/UX design does the clinic select, and what further revisions are required before implementation? | Stitch UI/UX screens have not yet been updated to reflect the 28 December 2026 package/service split, updated descriptions, and booking/payment flows. Update affected screens, then have the clinic review the revised designs and provide approval/changes. | Project team and clinic management |

## Hosting and Capacity

| ID | Open question | Known context | Decision owner |
| --- | --- | --- | --- |
| OQ-16 | Which Hostinger plan and deployment topology will host Next.js, NestJS, PostgreSQL, backups, and uploaded media? Who will activate the R2 storage account? | Hostinger is the intended hosting provider, but the deployment details are unconfirmed. As of 24 December 2026, Cloudflare R2 is selected for staging backup storage and activation is pending an authorized payment method supplied by the clinic or team. The encrypted backup script is prepared locally. The live bucket, upload and recovery test, and daily scheduling remain pending. | Technical team and clinic management |
| OQ-17 | What peak traffic and concurrent usage should be used for capacity planning beyond the current seasonal estimate? | Latest clarification: about 400 bookings/customers during the November-to-June breeding season, not necessarily 400 unique horses. Demand is expected to grow after launch. This is a planning estimate, not a performance target. | Clinic management and technical team |

## Confirmed Decisions

- Customers must sign in to book and may register horses in their personal accounts.
- Public stallion and mare catalogue records are clinic-owned. Customer-owned horses require clinic approval before public display.
- Customers may add and directly update private horse records used for services.
- Customer-owned horses require a separate publication request and clinic approval before public display.
- After publication, customers must submit a separate update request for every proposed public horse-detail change; administrators must approve it before the public record changes.
- Pedigrees may show a maximum of five generations.
- A stallion may be booked for multiple mares at overlapping times; this is not a conflict.
- Consultations use clinic-defined working hours and 15-minute slots. Whether this interval and schedule apply to the three direct appointment services in the 28 December update is open (OQ-24). The three flexible-duration services use requested dates/durations and clinic review before payment. “التشبية” is a clinic-reviewed request, not a flexible-duration item, pending OQ-14 clarification.
- No general daily booking or service-capacity limit is required; any service-specific restrictions must be approved.
- Full and installment payments are required. Installments use an external provider; provider selection and integration details remain open.
- Installments are handled through an external provider; the provider determines eligibility and handles collection. The project team integrates the provider but does not manage or collect installments.
- Horse status updates are text-only. Staff may select predefined statuses or enter text.
- WhatsApp is the primary customer notification and communication channel.
- In-website system notifications supplement WhatsApp. The exact events they cover remain open.
- The project team defines three administrative permission levels.
- The project team translates supplied content into English; the clinic reviews and approves the translations.
- Horse videos are uploaded as files and attached to horse profiles. No YouTube embeds, external video links, or on-site video players.
- The Media Library is independent from FLA Clinic News; horse videos may appear in both the library and horse profiles.
- Educational articles, FAQs, and general educational content are postponed.
- Event and auction information may be announced on the website, but online auction and sales operations are not part of the platform.
- Historical booking records will not be migrated; records begin at platform launch.

## Proposals Awaiting Clinic Approval

- Service descriptions and the service-to-booking/payment mapping from 28 December are recorded in the standalone [Clinic Service Catalogue Update — 28 December 2026](SRS/Clinic%20Service%20Catalogue%20Update%20-%202026-12-28.md); confirm outstanding pricing, operational details, and publication wording before treating them as final.
- The final meaning and operating procedure for “التشبية,” lavage price, boarding price periods, transport boundary, embryo-transfer exclusions, semen-package options/validity, and appointment slot rules remain open.

## Related Documents

- [SRS](SRS/SRS.md)
- [Platform Design](diagrams/Platform%20Design.md)
- [Client Information Checklist](SRS/Client%20Information%20Checklist.md)
- [Meeting Minutes - 15 December 2026](MOMs/FLA_Clinic_Meeting_Minutes_15-12-2026.md)
- [One-Month Delivery Plan](plan/FLA%20Clinic%20-%20One-Month%20Delivery%20Plan.md)
