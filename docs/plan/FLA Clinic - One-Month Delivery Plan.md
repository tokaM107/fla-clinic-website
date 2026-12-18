# FLA Clinic Delivery Plan

**Period:** 14 December 2026 to 11 January 2027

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
| 20 December | Walk through two booking options and a sample horse profile on staging. |
| 27 December | Trace one test booking from horse selection through payment to reception. |
| 3 January | Show a complete visit in the staff and customer dashboards. |
| 10-11 January | Launch on 10 January if approved. Review live bookings and hand over on 11 January. |

### Working Calendar

- 20 workdays across four five-day blocks
- Fridays, Saturdays, and 7 January are kept free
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

**Period:** 14-20 December 2026

| Day | Ghada | Toka | Alaa |
| --- | --- | --- | --- |
| 1 - Monday, 14 December | Use the desktop reference to generate mobile and Arabic variants with AI for half a day. Set up Next.js locale routes. | Draw the system diagram. Model users, horses, services, and bookings in PostgreSQL. | Draft the booking API with fictional requests. List unknown rules next to each field. |
| 2 - Tuesday, 15 December | Refine AI booking variants for guest/account and slot/request flows for half a day. Define the catalogue API response. | Create migrations and sample records for three stallions and two mares. Keep owner and publisher information separate. | Draft permission and booking tests. Include two mares requesting the same stallion. |
| 3 - Wednesday, 16 December | Demonstrate the variants if the clinic is available. Implement catalogue reads for services and packages in NestJS. | Review the data model and API examples with Alaa. Build the Next.js staff dashboard shell. | Build request validation and provisional booking states. Keep unconfirmed limits configurable. |
| 4 - Thursday, 17 December | Build bilingual navigation and form controls. Configure the Next.js staging build and preview environment. | Set up staging, automated builds, and database backups. Connect the staff horse list to sample data. | Build sign-in and access checks. Test public, customer, and staff reads with restricted records. |
| 5 - Sunday, 20 December | Deploy the web preview. Demonstrate Home, About, and a sample profile in both languages. | Deploy the staging API and database. Restore a backup into a test database and record pending clinic decisions. | Demonstrate a booking request and confirmation using test data. Mark rules that still require answers. |

### Review

Ask the clinic to choose the booking flow, scheduling rule, and staff roles.

If replies are pending, retain both prototype paths and continue catalogue and integration work.

## 2. Catalogue and Booking

**Period:** 21-27 December 2026

| Day | Ghada | Toka | Alaa |
| --- | --- | --- | --- |
| 6 - Monday, 21 December | Build stallion and mare search, profile, and pedigree views. Add awards and offspring. | Build staff horse and pedigree editors. Validate parent links, mare fields, and ownership. | Enforce access rules on horse and catalogue queries. Test public, private, and unpublished records. |
| 7 - Tuesday, 22 December | Build the horse comparison view. Connect service pages to the catalogue API and test both locales. | Implement package cards and booking links from Ghada's design. Build the quote API with horse and transport fees. | Validate two or three horses of the same type. Save the accepted quote against the booking. |
| 8 - Wednesday, 23 December | Connect the booking steps to sample responses. Show unavailable slots or pending staff approval. | Build the staff booking queue and approval screen. Connect the selected scheduling mode when confirmed. | Implement the confirmed scheduling rule or test both variants. Cover collisions, expiry, and overrides. |
| 9 - Thursday, 24 December | Build checkout summary, payment status, and retry screens using test amounts. | Add payment and invoice references to the schema. Show them in the staff booking detail. | Connect a test gateway or simulator. Verify callbacks and deduplicate payment and invoice requests. |
| 10 - Sunday, 27 December | Release the updated web demo to staging. Test mobile booking and back-navigation in both languages. | Deploy booking API and schema updates. Verify that a later price edit leaves the booked amount unchanged. | Test delayed payment, rejection, retries, and competing requests. Reconcile the test transaction. |

### Review

Trace a booking from horse selection to the staff queue.

Label the gateway as simulated until provider sandbox credentials are available.

## 3. Dashboards and Clinic Operations

**Period:** 28 December 2026 to 3 January 2027

| Day | Ghada | Toka | Alaa |
| --- | --- | --- | --- |
| 11 - Monday, 28 December | Build My Horses and My Bookings. Reuse the booking detail for upcoming visits and payment history. | Build staff customer and horse views. Add approved ownership and visibility rules to database queries. | Implement customer-scoped account, booking, and invoice APIs. Test with two separate accounts. |
| 12 - Tuesday, 29 December | Build the customer timeline and inbox. Implement the API for listing and marking a customer's alerts as read. | Build staff stage and assignment controls. Keep staff-only notes separate in storage. | Implement stage transitions and queue email updates. Test retries and role-specific note visibility. |
| 13 - Wednesday, 30 December | Build Contact, the map, and the WhatsApp link. Implement the contact endpoint and input validation. | Build staff price, service, and permission forms. Add dashboard counts for bookings and follow-ups. | Connect the invoice provider or a test adapter. Implement invoice retrieval, reconciliation, and retry. |
| 14 - Thursday, 31 December | Finish the gallery and information pages using shared templates. Preview an article if requested. | Reuse staff forms for media, articles, and sales. Add the public sale view with scheduled visibility. | Implement media links, sale expiry, and approved delivery channels. Test email in staging. |
| 15 - Sunday, 3 January | Deploy the web release candidate to staging. Observe a bilingual booking and record frontend fixes. | Deploy backend updates and walk reception through the staff dashboard. Record outstanding decisions. | Trace a booking through transport, care, follow-up, and invoicing. Verify notices and audit history. |

### Review

Ask reception and finance to review one complete visit.

Apply written answers to configuration, screens, and tests. Keep unapproved content in staging.

## 4. Acceptance and Release

**Period:** 4-11 January 2027

| Day | Ghada | Toka | Alaa |
| --- | --- | --- | --- |
| 16 - Monday, 4 January | Polish approved pages and translations. Check mobile layout, keyboard navigation, and errors. | Import approved records if supplied. Otherwise verify import templates or clinic data entry with samples. | Apply signed-off booking, access, and billing rules. Test them against clinic examples. |
| 17 - Tuesday, 5 January | Check Arabic and English across browsers and devices. Confirm that the production web build uses the correct API. | Test staff permissions, record counts, sale expiry, and recovery. Configure the production domain and alerts. | Run finance and operations tests for failures, duplicate payments, invoices, and private notes. |
| 18 - Wednesday, 6 January | Rehearse the web release and rollback. Obtain customer-journey sign-off and hand over publishing instructions. | Lead the release review and rollback rehearsal. Confirm backups, live accounts, and clinic approval. | Retest API defects. Ask finance to confirm methods, invoice fields, and the live payment test. |
| 19 - Sunday, 10 January | Deploy the approved Next.js release. Check live forms, account views, and locale switching. | Deploy the API and database migration. Check backups, rollback readiness, and the staff booking queue. | Trace the first clinic-authorized payment with finance. Match booking, gateway, and invoice references. |
| 20 - Monday, 11 January | Retest launch fixes. Hand over design files and the content-editing guide. | Verify backups and first bookings. Transfer access, renewal dates, and deployment instructions. | Check queues, failed events, and invoice delivery. Hand over backend runbooks and open issues. |

### Release Review

Launch requires clinic approval of booking, capacity, privacy, and billing rules; approved content; working provider accounts; and a tested recovery path.

If a blocker remains, demonstrate staging, record its owner, and agree a new cutover date.

## Open Questions: Booking and Access

All questions below require clinic confirmation. Request an initial walkthrough by 16 December. The team can demonstrate options using fictional records.

| Ask the clinic | Work the team can do now |
| --- | --- |
| Who manages the site and booking desk? Who owns each service and updates each status? What can each staff role see or change? | Toka drafts the staff roles and stage-owner table. Alaa tests access with example roles. Activate live permissions after the clinic names the owners. |
| How do clients book today, from first contact to completion? What goes wrong? Which steps differ by service? | Ghada maps a recent booking with reception when available. Until then, label prototype steps as examples. Alaa keeps service-specific steps configurable. |
| Does the customer choose a fixed slot or request a date for the clinic to accept or decline? Can one stallion serve two mares, and under what timing limits? | Ghada shows both date flows. Alaa tests overlapping requests with a sample limit. Set availability and confirmation rules before opening real slots. |
| For artificial insemination, which booking arrangements apply? Must the mare, stallion, or both attend the clinic? | Toka models animal attendance and transport as optional per service. Ghada shows the required fields after the clinic confirms the process. |
| Who owns the listed horses? Can clients list their own mares or stallions, and who approves publication? | Toka separates owner, submitter, and publisher in the schema. Use draft sample listings until the clinic approves publication rules. |
| Which details are public, signed-in, customer-private, or staff-only? Is an account required to book or optional for repeat customers? | Ghada prototypes both entry points. Alaa tests record ownership and restricted access. Use synthetic data for public demonstrations. |

### When an Answer Arrives

Toka records the clinic approver, date, and affected screens or APIs. The assigned developer updates the relevant rule and tests it against a clinic example.

## Open Questions: Content and Payments

Request finance, content, and media decisions by 23 December. These dates are review targets. Each item remains open until the clinic replies.

| Ask the clinic | Work the team can do now |
| --- | --- |
| What currency and payment methods apply? Is a deposit required? Are tax invoices needed? What are the tax, balance, and refund rules? | Alaa tests full-payment and deposit examples in a simulator. Finance confirms rules, provider, and invoice fields before live charging. |
| How many monthly visitors and bookings should the platform support? Are there seasonal peaks? | Toka estimates hosting and tests sample loads. Revisit capacity and provider costs when expected volumes are available. |
| Should videos appear on horse pages, in the gallery, or both? How many and what sizes are expected? Is YouTube acceptable or is paid hosting preferred? | Ghada previews both placements. Alaa uses sample media links. The clinic selects hosting after reviewing quality, playback speed, and budget. |
| Should service updates allow text only or also photos? Who can view each update? | Ghada previews both note formats. Alaa tests private and customer-visible text. Enable photo sharing after approval. |
| Should educational articles launch with the site? Who supplies, translates, approves, and updates content? | Ghada prepares an unpublished sample. Toka provides draft and publish controls. The clinic identifies an editor and approves both languages. |
| Should developers import historical clinic data, or will staff enter it after handover? What files and access can the clinic provide? | Toka prepares an import template and a staff-entry example. Request an anonymized sample, counts, and scope before estimating or importing historical records. |

### If Replies Are Late

At each five-day review, Toka lists affected work and the next decision date.

Continue unaffected features and sample-data tests. The clinic may defer an optional feature explicitly.

Unresolved release-critical decisions move the launch date.

## What to Test

Use these checks during the clinic walkthrough on 3 January and again before launch.

| Area | What should work |
| --- | --- |
| Public pages | Home, About, Services, Stallions, Mares, Packages and Pricing, Media Gallery, How It Works, and Contact. Check news, FAQ, policies, map, WhatsApp, and enquiry delivery in both languages. |
| Services | Natural breeding, artificial insemination, fresh/chilled/frozen semen, collection and analysis, embryo transfer, pregnancy follow-up, veterinary and reproductive examinations, transport, vaccination and field visits, boarding, show preparation, and seasonal sales. |
| Horse profiles | Show breed, age, color, height, media, pedigree, awards, status, services, and fees for approved listings. Check stallion offspring and mare breeding history and donor/recipient status. Compare two or three horses of the same type. Hide empty awards and expired sales. |
| Booking | Using the confirmed flow, select the service, applicable horse, package, location, transport, and date. Review the price, pay, and receive confirmation. Test a full slot, invalid input, declined payment, retry, and duplicate notification. |
| Customer account | Edit profile and horses. View bookings, appointments, timeline, notifications, payments, and invoices. Verify that one customer cannot view another customer's records. |
| Staff dashboard | Edit catalogue, prices, media, staff access, and sales. Manage customers, bookings, transport, examinations, follow-up, payments, invoices, and notifications. Check overview totals against actual bookings. |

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
| 14 December request | Brand files, target audience, bilingual service names, three stallions, and two mares. Supply pedigree, images, rights, and example fees. |
| 16 December review | Approve the prototype, service stages, staff roles, capacity, field coverage, and transport rates. Confirm deposit, cancellation, and refund rules, payment methods, and invoicing requirements with the accountant. |
| 20 December request | Provide provider test accounts and draft bilingual content. Include package inclusions, service prerequisites, team, contact details, hours, FAQ, sale rules, and show-preparation details. |
| 3 January target | Approve final prices, service descriptions, translations, medical wording, policies, media, and publishing permissions. Confirm partners, testimonials, and claims approved for publication. |
| 4-5 January | Supply live merchant and accounting access. Complete staff and finance tests, then approve or reschedule launch. |

## SEO Specialist Schedule

| When | Specialist work |
| --- | --- |
| Week 1 | Obtain publishing access, approved service areas, Search Console, Analytics, and Google Business Profile access from the clinic. |
| Week 2 | Research Arabic and English searches. Match keywords to horse, service, package, and article pages. |
| Week 3 | Prepare titles, descriptions, headings, image text, URLs, internal links, and articles. Obtain clinic approval for clinical content. |
| Week 4 | Check sitemap, robots.txt, language links, structured data, mobile pages, and local listings. Submit the sitemap, test conversion reporting, and agree a post-launch review. |

## Paid Services and Handover

The clinic approves purchases and owns accounts.

- Toka deploys the backend and database.
- Ghada deploys the web application.
- Alaa integrates payment, invoice, and messaging providers.

| Service | Planned choice | Decision or check |
| --- | --- | --- |
| Hosting and domain | Hostinger, PostgreSQL, and a .com domain. | Confirm hosting region and renewal price. Review the final Hostinger deployment option and check .sa paperwork if needed. |
| Backups and media | Daily offsite copies, photos in object storage or on the server, and sample video links pending the hosting decision. | Approve storage and viewing estimates. Test recovery and mobile playback. |
| Clinic email | Clinic mailboxes and Resend for automated emails. | Verify sender and delivery for booking, password recovery, and status updates. |
| Payments | Moyasar and Tap as potential providers. | The clinic supplies registration and bank details. Confirm fees, settlement, refunds, and approved card or wallet methods. |
| Invoicing | Use the current accounting system or assess Zoho Books, Daftra, Qoyod, or Wafeq. | The accountant confirms the applicable ZATCA workflow. Test invoice creation, retry, and retrieval. |
| Messaging | Launch with email, in-app alerts, and a WhatsApp contact button. | Automated WhatsApp, SMS, and installment payments require separate provider approval and pricing. |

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
