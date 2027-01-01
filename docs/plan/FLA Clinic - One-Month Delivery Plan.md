# FLA Clinic Delivery Plan

**Period:** 19 December 2026 to 13 January 2027

Start with a clickable prototype, a database model, and a test booking API. Use fictional horses and bookings until the clinic confirms how its staff work.

The delivery target is a bilingual website where breeders can book, pay, and track a visit.

## Team Responsibilities

| Owner | Main responsibility |
| --- | --- |
| Toka | Own system design, PostgreSQL, and pricing APIs. Implement the staff dashboard and selected public screens from Ghada's designs. Deploy the API and database and manage backups. |
| Alaa | Own the booking, access, payment, and invoice APIs. Write backend tests, trace failed transactions, and lead finance acceptance. |
| Ghada | Own AI-assisted UI/UX. Build bilingual customer screens and the catalogue, contact, and notification APIs. Deploy the Next.js application to staging and production. |
| Clinic lead | Confirm workflows, assign staff owners, supply content and accounts, and approve the release. |
| SEO specialist | Own keyword research, search content, technical SEO, local listings, and reporting. |

## Monthly Targets

| Date | Demonstration |
| --- | --- |
| 23 December | Walk through service-specific booking options and a sample horse profile on staging. |
| 30 December | Trace one test booking from horse selection through payment to reception. |
| 6 January | Show a complete visit in the staff and customer dashboards. |
| 12-13 January | Launch on 12 January if approved. Review live bookings and hand over on 13 January. |

### Working Calendar

- 20 workdays across four five-day blocks
- Thursdays and Fridays are kept free
- Clinic review dates are requests
- Live launch depends on clinic responses and provider access

### Design Time

Budget two half-days across Days 1-2 for Ghada to generate and refine the prototype. Reuse approved components for later screens.

At each demonstration, move backend fixes to whoever has capacity.

### Technology Stack

- Next.js for the public site and both dashboards
- NestJS for the API
- PostgreSQL for clinic records

## 1. Prototype and Foundations

**Period:** 19-23 December 2026

| Day | Ghada | Toka | Alaa |
| --- | --- | --- | --- |
| 1 - Saturday, 19 December | **Fully completed:** Set up the frontend, configured Next.js locale routes for Arabic and English, and finalized the responsive Home page for mobile and desktop in both locales. | Draw the system diagram. Model users, horses, services, and bookings in PostgreSQL. | Draft the booking API with fictional requests. List unknown rules next to each field. |
| 2 - Sunday, 20 December | **Completed:** Complete UI design for the main website pages, including Services. Refine the signed-in customer flow and prototypes for appointment, breeding, flexible-duration, and request-based service booking for half a day. Define the catalogue API response. | Create migrations and sample records for three stallions and two mares. Keep owner and publisher information separate. | Draft permission and booking tests. Verify overlapping bookings for one stallion are allowed; leave mare-conflict behavior unresolved. |
| 3 - Monday, 21 December | Demonstrate the variants if the clinic is available. Implement catalogue reads for services and packages in NestJS. Complete UI design for the customer portal pages. | Review the data model and API examples with Alaa. Build the Next.js staff dashboard shell. | Build request validation and provisional booking states. Do not add general capacity limits; leave unconfirmed service-specific restrictions inactive. |
| 4 - Tuesday, 22 December | Build bilingual navigation and form controls. Configure the Next.js staging build and preview environment. Complete UI design for the admin portal pages. | Set up staging, automated builds, and database backups. Connect the staff horse list to sample data. | Build sign-in and access checks. Test public, customer, and staff reads with restricted records. |
| 5 - Wednesday, 23 December | Deploy the web preview. Demonstrate Home, About, and a sample profile in both languages. | Deploy the staging API and database. Restore a backup into a test database and record pending clinic decisions. | Demonstrate a booking request and confirmation using test data. Mark rules that still require answers. |

### Review

Ask the clinic to confirm service-specific booking flows and scheduling rules. The project team defines the administrative roles and permissions.

If replies are pending, retain both prototype paths and continue catalogue and integration work.

**Checkpoint update - 22 December 2026:** The repository now includes bilingual Home/About and horse catalogue/profile screens with fictional sample content, protected clinic horse editing routes, public/customer horse read boundaries, and a provisional booking confirmation route with status history. The disposable local database check now validates a backup restore. The frontend preview has not been built or deployed because its locked dependencies did not finish installing in this environment. Staging deployment and a real backup restore remain pending until the hosting topology and test source are confirmed (OQ-16). The exact staff permission levels remain a project-team decision (OQ-06); unresolved service and mare scheduling rules remain open (OQ-01 to OQ-04).

**Alaa follow-up - 28 December 2026:** Booking requests now reject appointment slots that are closed, already reserved, or no longer in the future. Focused booking validation, booking service, booking-read access, authentication, and HTTP tests pass (22 tests); backend build and lint pass. The full backend suite still has four failures in staff horse controller tests, outside this booking change. `npm run test:db` is blocked by a schema/migration conflict: migration `2000000000000-horse-profile-fields.sql` tries to add `production_record`, which already exists at migration setup. Slot-to-service association and clinic working-hour validation remain unavailable in the current slot model and need approved availability rules. The planned 23 December booking walkthrough has no completion evidence in this repository and remains unverified.

**Alaa catalogue and booking follow-up - 28 December 2026 (updated 1 January 2027):** Added tests for published service and package matching, own-horse access, private/unpublished horse rejection, role matching, future/closed/unavailable appointment slots, collision errors, flexible requests, and repeated stallion bookings without a mare-conflict rule. Booking prices are snapshotted from the database in halalas. The fake payment and invoice adapters exercise delayed, duplicate, conflicting, and failed outcomes; payment attempts, webhook events, and invoice status are persisted in PostgreSQL. Backend build and focused payment tests pass, and five payment lifecycle integration cases pass against a fresh PostgreSQL database. The fake adapters remain simulated; clinic payment and invoice rules and a real provider are still pending. Fresh-database migration setup passed through migration 240.

## 2. Catalogue and Booking

**Period:** 26-30 December 2026

| Day | Ghada | Toka | Alaa |
| --- | --- | --- | --- |
| 6 - Saturday, 26 December | Build stallion and mare search, profile, and pedigree views. Add awards and offspring. | Build staff horse and pedigree editors. Validate parent links, mare fields, and ownership. | Enforce access rules on horse and catalogue queries. Test public, private, and unpublished records. |
| 7 - Sunday, 27 December | Build the horse comparison view. Connect service pages to the catalogue API and test both locales. | Implement package cards and booking links from Ghada's design. Build the quote API with horse and transport fees. | Validate two or three horses of the same type. Save the accepted quote against the booking. |
| 8 - Monday, 28 December | Connect the proposed booking-method flows to sample responses. Show unavailable appointment slots, service-specific horse details, and requests pending staff review. | Build the staff booking queue and approval screen. Apply confirmed appointment, breeding, flexible-duration, and request-based booking rules. | Test 15-minute appointment-slot collisions, unavailable slots, relevant mare/stallion selection, flexible boarding/teasing requests, clinic review of service requests, and allowed stallion overlap. Leave mare-conflict behavior unresolved. |
| 9 - Tuesday, 29 December | Build checkout summary, payment status, and retry screens using test amounts. | Add payment and invoice references to the schema. Show them in the staff booking detail. | Connect a test gateway or simulator. Verify callbacks and deduplicate payment and invoice requests. |
| 10 - Wednesday, 30 December | Release the updated web demo to staging. Test mobile booking and back-navigation in both languages. | Deploy booking API and schema updates. Verify that a later price edit leaves the booked amount unchanged. | Test delayed payment, rejection, retries, and competing requests. Reconcile the test transaction. |

### Review

Trace a booking from horse selection to the staff queue.

Label the gateway as simulated until provider sandbox credentials are available.

## 3. Dashboards and Clinic Operations

**Period:** 2-6 January 2027

| Day | Ghada | Toka | Alaa |
| --- | --- | --- | --- |
| 11 - Saturday, 2 January | Build My Horses and My Bookings. Reuse the booking detail for upcoming visits and payment history. | Build staff customer and horse views. Add approved ownership and visibility rules to database queries. | Implement customer-scoped account, booking, and invoice APIs. Test with two separate accounts. |
| 12 - Sunday, 3 January | Build the customer timeline and confirmed in-website system notifications. | Build staff stage and saved-status controls. Keep staff-only notes separate in storage. | Implement custom text updates, WhatsApp notifications as the primary channel, and in-website system notifications. Test retries and role-specific note visibility. |
| 13 - Monday, 4 January | Build Contact, the map, and the WhatsApp link. Implement the contact endpoint and input validation. | Build staff price, service, and permission forms. Add dashboard counts for bookings and follow-ups. | Connect the invoice provider or a test adapter. Implement invoice retrieval, reconciliation, and retry. |
| 14 - Tuesday, 5 January | Finish the independent Media Library, FLA Clinic News, and information pages using shared templates. Educational articles and FAQs are postponed. | Reuse staff forms for media and news. Add informational event and auction announcements; do not build online auction or sale transaction workflows. | Implement media associations and approved announcement visibility. Test WhatsApp notifications in staging; test email only if approved as a secondary channel. |
| 15 - Wednesday, 6 January | Deploy the web release candidate to staging. Observe a bilingual booking and record frontend fixes. | Deploy backend updates and walk reception through the staff dashboard. Record outstanding decisions. | Trace a booking through transport, care, follow-up, and invoicing. Verify WhatsApp notices and audit history. |

### Review

Ask reception and finance to review one complete visit.

Apply written answers to configuration, screens, and tests. Keep unapproved content in staging.

## 4. Acceptance and Release

**Period:** 9-13 January 2027

| Day | Ghada | Toka | Alaa |
| --- | --- | --- | --- |
| 16 - Saturday, 9 January | Polish approved pages and translations. Check mobile layout, keyboard navigation, and errors. | Import approved horse/catalogue records if supplied. Otherwise verify import templates or clinic data entry with sample data. Do not import historical bookings. | Apply signed-off booking, access, and billing rules. Test them against clinic examples. |
| 17 - Sunday, 10 January | Check Arabic and English across browsers and devices. Confirm that the production web build uses the correct API. | Test staff permissions, record counts, announcement visibility, and recovery. Configure the production domain and alerts. | Run finance and operations tests for failures, duplicate payments, invoices, and private notes. |
| 18 - Monday, 11 January | Rehearse the web release and rollback. Obtain customer-journey sign-off and hand over publishing instructions. | Lead the release review and rollback rehearsal. Confirm backups, live accounts, and clinic approval. | Retest API defects. Ask finance to confirm methods, invoice fields, and the live payment test. |
| 19 - Tuesday, 12 January | Deploy the approved Next.js release. Check live forms, account views, and locale switching. | Deploy the API and database migration. Check backups, rollback readiness, and the staff booking queue. | Trace the first clinic-authorized payment with finance. Match booking, gateway, and invoice references. |
| 20 - Wednesday, 13 January | Retest launch fixes. Hand over design files and the content-editing guide. | Verify backups and first bookings. Transfer access, renewal dates, and deployment instructions. | Check queues, failed events, and invoice delivery. Hand over backend runbooks and open issues. |

### Release Review

Launch requires clinic approval of booking, service-specific availability, privacy, and billing rules; approved content; working provider accounts; and a tested recovery path.

If a blocker remains, demonstrate staging, record its owner, and agree a new cutover date.

## Open Questions: Booking and Access

See the [Open Questions register](../Open%20Questions.md) for the current consolidated decision list. This plan section retains the work-specific context and follow-up actions.

Use these questions to collect clinic decisions and track project-team-owned definitions. Request an initial walkthrough by 21 December. The team can demonstrate options using fictional records.

| Ask the clinic | Work the team can do now |
| --- | --- |
| Which status options and stage owners apply to each service? | Three administration levels are required. The project team defines roles and permissions; one person currently administers the website. Clinic operations confirms service stages and owners. |
| Which services use each proposed booking method, and what service-specific details and stages are required? How should conflicts involving mares be handled? | The proposed appointment, breeding, flexible-duration, and request-based groups are workflow aids only; they do not change the service categories or combine services. Appointment-based services use clinic-defined working hours and 15-minute slots. Boarding and teasing use flexible dates and durations; request-based services require clinic review of arrangements, scheduling, and applicable costs. No general daily service-capacity limit is required. Overlapping bookings for one stallion are allowed. Leave mare-conflict rules unimplemented until confirmed. |
| For artificial insemination, which booking arrangements apply? Must the mare, stallion, or both attend the clinic? | Toka models animal attendance and transport as optional per service. Ghada shows the required fields after the clinic confirms the process. |
| Which details are public, signed-in, customer-private, or staff-only? Who reviews customer requests to publish a horse? | The clinic owns the public stallion and mare catalogue. Customers must sign in to book; their own horse records are private unless the clinic reviews and approves a publication request. Confirm role-based visibility. |

### When an Answer Arrives

Toka records the clinic approver, date, and affected screens or APIs. The assigned developer updates the relevant rule and tests it against a clinic example.

## Open Questions: Content and Payments

See the [Open Questions register](../Open%20Questions.md) for the current consolidated decision list. This plan section retains the work-specific context and follow-up actions.

Request finance, content, and media decisions by 28 December. These dates are review targets. Each item remains open until the clinic replies.

| Ask the clinic | Work the team can do now |
| --- | --- |
| What currency and payment methods apply? What are the installment schedule, tax, balance, and refund rules? What invoicing workflow does accounting require? | Full payments are supported. Installments use an external provider; the technical team integrates but does not manage or collect them. Finance confirms terms, provider eligibility, and digital invoice requirements before live charging. |
| What traffic peaks and growth should hosting support beyond the initial estimate? | The clinic estimates approximately 400 bookings/customers during the November-June breeding season, not necessarily 400 unique horses, with growth expected after launch. Toka uses this as a planning estimate and confirms expected traffic before final sizing. |
| What video file sizes, formats, and storage limits should be supported? | Horse videos are uploaded as files and attached to horse profiles, with an estimate of 1-2 videos for each of 25-30 horses. No YouTube embeds, external links, or on-site video player. Confirm storage and presentation approach. |
| Who can see each text-only service update, and which WhatsApp account/provider will send notifications? | Updates are text-only; staff can select a predefined status or enter text. WhatsApp is the primary customer notification and communication channel. Confirm account/provider and visibility rules. |
| Which news, announcements, initiatives, and general clinic videos are ready for FLA Clinic News? | FLA Clinic News includes news, announcements, and initiatives. The Media Library is independent. Educational articles, FAQs, and general educational content are postponed. |

### If Replies Are Late

At each five-day review, Toka lists affected work and the next decision date.

Continue unaffected features and sample-data tests. The clinic may defer an optional feature explicitly.

Unresolved release-critical decisions move the launch date.

## What to Test

Use these checks during the clinic walkthrough on 6 January and again before launch.

| Area | What should work |
| --- | --- |
| Public pages | Home, About, Services, Stallions, Mares, Packages and Pricing, Media Library, How It Works, FLA Clinic News, and Contact. Check policies, map, WhatsApp, and enquiry delivery in both languages. Educational articles and FAQs are postponed. |
| Services | Natural breeding, artificial insemination, fresh/chilled/frozen semen, collection and analysis, embryo transfer, pregnancy follow-up, veterinary and reproductive examinations, transport, vaccination and field visits, boarding and teasing, and show preparation. Auction and event content is informational only; no online auction or sales management. |
| Horse profiles | Show breed, age, color, height, media, pedigree up to five generations, awards, status, services, and fees. Check clinic-owned catalogue horses, clinic approval of customer listing requests, horse video attachments, stallion offspring, and mare breeding history. Compare two or three horses of the same type. |
| Booking | Require customer sign-in. Test approved appointment-based working hours and 15-minute slots, unavailable-slot handling, service-specific mare/stallion selection, flexible boarding/teasing dates and durations, and request-based clinic review of scheduling and costs. Verify overlapping stallion bookings are allowed. Do not assert an unresolved mare-conflict rule. Test invalid input, declined payment, retry, and duplicate notification. |
| Customer account | Edit profile and private horse records directly. Submit a separate public-listing request for a customer-owned horse and separate approved public-detail update requests after publication. View bookings, appointments, timeline, notifications, payments, and invoices. Verify that one customer cannot view another customer's records. |
| Staff dashboard | Edit catalogue, prices, media, staff access, and announcements. Review customer horse-detail and publication requests. Manage customers, bookings, transport, examinations, follow-up, payments, invoices, and text-only status updates. Check overview totals against actual bookings. |

## Example Timeline for Clinic Review

| Stages | Proposed customer-visible stages |
| --- | --- |
| 1-3 | Booking created, booking confirmed, payment received |
| 4-7 | Transport scheduled, horse collected, in transit, arrived at clinic |
| 8-10 | Veterinary examination, insemination, follow-up appointment |
| 11-12 | Pregnancy result, service complete or repeat insemination recommended |

### Visibility

Confirm the stages that apply to each service. Show dates and approved notes. Keep private clinical notes within the staff dashboard.

## Clinic Inputs and SEO

The clinic names a decision-maker and accountant. A separate SEO specialist owns search work.

## What the Clinic Provides

| Due | Inputs and decisions |
| --- | --- |
| 19 December request | Brand files, target audience, bilingual service names, three stallions, and two mares. Supply pedigree, images, rights, and example fees. |
| 21 December review | Approve the prototype, service stages, field coverage, and transport rates. Confirm service-specific availability rules, cancellation and refund rules, payment methods, and invoicing requirements with the accountant. |
| 23 December request | Provide provider test accounts and clinic-supplied source content, such as package inclusions, service prerequisites, team, contact details, hours, news, event and auction announcements, and show-preparation details. The project team translates content into English for clinic review; full horse inventory and remaining content can be added later. |
| 6 January target | Approve final prices, service descriptions, project-team translations, medical wording, policies, media, and publishing permissions. Confirm partners, testimonials, and claims approved for publication. |
| 9-10 January | Supply live merchant and accounting access. Complete staff and finance tests, then approve or reschedule launch. |

## SEO Specialist Schedule

| When | Specialist work |
| --- | --- |
| Week 1 | Obtain publishing access, approved service areas, Search Console, Analytics, and Google Business Profile access from the clinic. |
| Week 2 | Research Arabic and English searches. Match keywords to horse, service, package, and content pages selected for launch. |
| Week 3 | Prepare titles, descriptions, headings, image text, URLs, internal links, and approved launch content. Obtain clinic approval for clinical content. |
| Week 4 | Check sitemap, robots.txt, language links, structured data, mobile pages, and local listings. Submit the sitemap, test conversion reporting, and agree a post-launch review. |

## Paid Services and Handover

The clinic approves purchases and owns accounts.

- Toka deploys the backend and database.
- Ghada deploys the web application.
- Alaa integrates payment, invoice, and messaging providers.

| Service | Planned choice | Decision or check |
| --- | --- | --- |
| Hosting and domain | Hostinger, PostgreSQL, and a .com domain. | Confirm hosting region and renewal price. Review the final Hostinger deployment option and check .sa paperwork if needed. |
| Backups and media | Daily offsite copies, photos, and uploaded horse video files; storage approach pending the hosting decision. | Estimate storage for 25-30 horses with 1-2 video files each. Approve storage and file-size limits. Test recovery and the approved video presentation method. |
| Clinic email | Clinic mailboxes and Resend for automated emails. | Verify sender and delivery for booking, password recovery, and status updates. |
| Payments | Moyasar and Tap as potential providers. | The clinic supplies registration and bank details. Confirm fees, settlement, refunds, and approved card or wallet methods. |
| Invoicing | Use the current accounting system or assess Zoho Books, Daftra, Qoyod, or Wafeq. | The accountant confirms the applicable ZATCA workflow. Test invoice creation, retry, and retrieval. |
| Messaging | WhatsApp is the primary customer notification and communication channel. | Confirm the WhatsApp account/provider and automation costs. Other notification channels require approval. |

### Budget

The 30 November 2026 brief estimated annual costs of EGP 8,664-11,804 initially and EGP 12,583-14,923 on renewal, with an estimated upfront cost of EGP 11,880.

The introductory offer has expired. Obtain fresh quotes and recalculate for the selected channels, payment fees, accounting, and tax.

### Handover

The clinic receives:

- Design files
- Staff guide
- Account ownership
- Renewal dates
- Backup and recovery steps
- Alert contacts
- Open-issues list

Agree support owners and support duration.

Paid advertising and live auction bidding require separate scope approval.

## Source Briefs

- `Fla-Clinic-report.pdf`, Sections 4-10
- `paid_services.pdf`, dated 30 November 2026
