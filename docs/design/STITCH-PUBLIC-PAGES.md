# Public website page behavior

[Website structure](WEBSITE-STRUCTURE.md) · [Booking and account](STITCH-BOOKING-ACCOUNT.md) · [Administration](STITCH-ADMIN-PAGES.md)

This document turns the Stitch public screens into page behavior guidance: what each section presents, where actions lead, and which records may appear. The [SRS](../SRS/SRS.md) and [clinic catalogue update](../SRS/Clinic%20Service%20Catalogue%20Update%20-%202026-12-25.md) take precedence over example content and prices. Staff names, achievements, testimonials, horse records, prices, and contact details need approval before publication.

## Shared public behavior

The header gives access to Home, About, Services, Horses (Stallions, Mares, Comparison), Packages, Contact, account, and contextual booking. The footer links to How It Works, Media, News, Privacy, and Terms. The mobile menu must provide the same destinations. Language switching keeps the user on the equivalent page, remembers the preference, and uses RTL for Arabic and LTR for English. Routes and identifiers remain language-neutral.

Only published services, packages, media, news, and consented horse records appear publicly. Draft, archived, rejected, and owner-private items must also be absent from search, direct links, related content, and public APIs. Every list needs a useful empty state; loading failures need a retry. Booking actions preserve selected service, package, and horse context across sign-in.

The Stitch shared-components design illustrates horse cards, comparison selection, pedigree controls, galleries, form feedback, date selection, and booking states. Its generic twelve-stage tracker and auction bid example do not define website behavior: tracking depends on the service, and auctions are announcements only.

## Home `/`

### Introduction and entry points

The opening section explains the clinic's equine reproduction focus and offers routes to explore horses, inspect services, or begin booking. The booking action opens service selection unless a service is already known. Claims and imagery require clinic approval.

### Services and packages

Summarize the current service catalogue and separately present the two breeding packages. Service cards open service details; package cards open package details. A card may show an approved price or explain that the clinic confirms a quote. Do not turn semen types or breeding methods into standalone services. The current catalogue's direct appointment, reviewed request, flexible duration, and contact-only distinctions control the next action.

### Horses, media, news, and next step

Featured stallions and mares are separate sections sourced from published records. Each opens a profile. Selected media opens the independent Media Library. News and event/auction teasers open announcements without bidding or sale actions. A brief journey leads to How It Works; the final prompt offers contact or the relevant booking entry.

## About `/about`

The page moves from clinic story to mission/vision, specialties, team, credentials, partners, milestones, testimonials, and contact. Publish each section only when its facts have been supplied and approved; omit sections still lacking content. Specialty references can link to service details. The closing action leads to Contact.

## Services `/services`

### Catalogue and actions

Display published services with a concise purpose, approved price or quote status, and a next action. Visitors can browse categories and open details. Grouping helps discovery without implying identical booking rules. Policy links and contact help visitors who are unsure which service fits. Guests may browse but must sign in to request a service.

### States

An empty category explains the lack of published services and offers all services. A load error offers retry. An unpublished service is unavailable even through a saved URL.

## Service detail `/services/{slug}`

Show the service purpose, inclusions, execution steps, horse eligibility and customer requirements, pricing notes, and related services. Explain what the customer supplies and what the clinic confirms. Medical claims and example prices need approval.

The primary action is driven by the service: choose a direct appointment, submit a clinic-reviewed request, enter requested dates and duration, or contact the clinic for show preparation. The page states when payment occurs and whether clinic review happens first. Related services open their own details. Missing and unpublished records show safe unavailable states without draft content.

## Packages `/packages`

Show the two approved breeding packages with inclusions, exclusions, attempts/validity when confirmed, and approved price or review-based quote language. Each opens its own detail page. A separate route to Services helps customers seeking one procedure. If no package is published, show an empty state and retain the Services route. A guest's chosen package persists through sign-in.

## Package detail `/packages/{slug}`

Explain the selected package's steps, horse requirements, options, exclusions, price, conditions, review process, and request action. Show only confirmed terms. The Stitch design includes an unavailable state but does not establish final package copy. A request enters the package-specific booking flow; payment follows clinic review where required. Missing or unpublished packages show unavailable without exposing drafts.

## How It Works `/how-it-works`

Organize the journey around five paths shown in Stitch: direct appointments, specialized clinic-reviewed requests, flexible-duration services, breeding packages, and contact-only coordination. Explain that the customer chooses a service, identifies the horse, supplies applicable details, reviews price or quote status, then either pays through the configured provider or waits for clinic review. Booking, payment, and tracking have separate statuses. Do not promise every service a fixed slot, immediate confirmation, or the same tracking stages. Login and registration link into the customer flow.

## Stallions `/stallions`

Show only published, consented stallions. Search matches Arabic and English names. Filters cover approved breed, age, color, and public availability values; sort supports featured, name, and age. Each card opens the profile and can be added to a stallion comparison. A comparison tray leads to `/horses/compare`. Clearing filters restores the list. Distinguish no matching filters from no published stallions.

## Stallion detail `/stallions/{slug}`

Present bilingual identity and public facts, approved photos and attached video files, pedigree up to five generations, achievements, registered offspring, and applicable breeding options. Pedigree controls support zoom/reset and links to published relatives. Compare adds the horse to the stallion comparison. Booking starts with the horse preselected and offers only applicable approved services. Fresh, chilled, frozen, natural, and artificial methods are options within relevant services/packages, not standalone catalogue entries. Videos attach to horse profiles and may appear in Media; no external embeds or on-site video player is specified.

## Mares `/mares`

The mare catalogue follows the same publication, bilingual search, sort, comparison, and empty-state rules as Stallions. Its filters also cover approved public production record and embryo-transfer participation. Owner-private reproductive or clinical information must not leak through filter values or counts. The compare action selects mares only.

## Mare detail `/mares/{slug}`

Present public identity and media, pedigree, achievements, production/foal record, embryo-transfer status or role where approved, and applicable services. Booking carries the mare into the relevant flow. Private clinical notes and customer ownership details stay hidden. A sale status may be informative, but there is no online transaction.

## Horse comparison `/horses/compare`

Use separate stallion and mare modes. Users select horses from catalogue cards or the add-horse control, remove one, or clear the set. With fewer than two, explain how to complete a comparison. With enough, show a side-by-side table of approved comparable attributes and links to profiles. Never mix stallions and mares. Remove a horse that becomes unpublished without exposing its previous public data.

## Media Library `/media`

Organize approved media into featured, clinic, horse, and event/achievement groups. Visitors can move through featured items, open categories, and see informative empty states. The library remains independent from News. Horse videos may appear both here and on profiles; general clinic videos may appear in News. File size, storage, and access method remain to be confirmed.

## FLA Clinic News `/news`

Show recent clinic updates and informational event/auction announcements. Visitors can load more, open an item, return to the list, and explore related announcements. Scheduled or draft items appear only after publication. Auctions provide event information and contact details only; bidding, offers, and online sales remain out of scope. Educational articles and FAQs remain postponed.

## Contact `/contact`

Display approved phone, WhatsApp, email, address, hours, and location. The inquiry form collects name and message, contact details, preferred reply method, subject, optional horse context, and privacy consent. Validate required fields and ensure a usable reply method. Success shows a receipt; validation or delivery failure retains entered values for correction or retry. Publish map data only after confirmation. Direct WhatsApp contact should be prominent as the primary communication channel.

## Privacy `/privacy-policy` and Terms `/terms`

Both pages use a contents list linked to their sections. Privacy covers collected data, use, protection, retention/rights, and contact. Terms covers service scope, appointments, catalogue publication, media rights, and liability. Approved legal text is required before release. `/terms` is the intended repository route and is not implemented yet; registration and footer links should use it when the page is built.
