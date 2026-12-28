# Client Information Checklist

This checklist contains project inputs that should be supplied by Clinic FLA. It is separate from the Software Requirements Specification because these items are content and configuration inputs rather than software requirements. The clinic's 25 december 2026 catalogue update is recorded in the [bilingual standalone service catalogue](Clinic%20Service%20Catalogue%20Update%20-%202026-12-28.md); listed unresolved details below still need confirmation.

The project team should collect architecture, core booking, and integration decisions before implementing those parts. The complete clinic profile, horse inventory, pedigrees, and expanded content do not need to be ready before development starts; they can be added through the Admin Dashboard later.

## Inputs Required for Design and Core Implementation

- Confirm the 25 december catalogue names, descriptions, prices, categories, and request/payment flows for publication
- Confirm the outstanding lavage price, boarding price periods, breeding package semen options and validity, meaning of “التشبية”, transport boundary, embryo-transfer exclusions, and frozen-semen monitoring policy
- Core booking steps and required information for each service, including whether a mare, stallion, or both are involved
- Working hours and slot length for the three direct appointment services (the 15-minute interval is not confirmed for them)
- Request-based service details, review process, and how the clinic confirms scheduling and applicable costs
- Unavailable-slot display choice (hidden or shown as unavailable)
- Service-specific horse attendance, transport, availability, and request-review rules
- Mare booking-conflict rule
- Payment gateway and installment-provider choices before integration
- Digital invoicing requirements from the accounting team
- Official phone and WhatsApp details for customer communication
- Preferred design selection and requested revisions

Logo, brand colors, fonts, target audience, and preferred-site examples should be supplied for design where available.

Representative sample clinic, service, horse, and media records may be used for prototypes and tests. The full horse inventory is not a prerequisite for starting development.

## Clinic Information

The supplied mission statement, slogan, phone number, and service-area notes are organized in [Clinic data](../Clinic%20data.md). Confirm items marked there before publication.

- Year founded and years of experience
- Clinic story, vision, mission, and values
- Available licenses, accreditations, and certificates
- Medical and administrative team names, photos, qualifications, and specialties
- Partners, stables, or cooperating organizations and permission to publish their names or logos
- Verified and publishable achievements and figures
- Customer testimonials and success stories, if available

## Service Information

Confirm the final service catalog and core booking rules before implementing booking. Detailed promotional descriptions, media, and expanded instructions can be added later.

For each service, provide:

- Confirmed service name and category
- Which services are available for online booking
- Service-specific booking process and required information
- Required horse, stallion, mare, package, location, and appointment selections
- Whether a booking is immediate or requires clinic review
- Service-specific restrictions and follow-up stages
- Tests, vaccinations, or documents the customer must prepare
- Confirm all prices and package terms marked open in the dated service catalogue before publication
- Cancellation, modification, and refund policy
- Short and detailed descriptions, photos, and videos can be supplied later through the Admin Dashboard

For special services, provide:

- Show-preparation inclusions
- Contest names the clinic normally attends
- Event and auction announcement details for display in FLA Clinic News

## Stallion Information

Define the horse data structure and access rules before implementation. The complete horse inventory and pedigree data can be entered later through the Admin Dashboard.

For each stallion, the Admin Dashboard should support:

- Name in Arabic and English
- Photos and videos
- Breed, age, color, height, and specifications
- Pedigree, including sire, dam, and grandparents
- Pedigree information for up to five generations
- Achievements and championships
- Offspring
- Available services
- Service fee
- Status
- For customer-owned horses proposed for public display, provide the owner's request and information needed for clinic review and approval
- Customers may add and update their privately owned horse records directly for service use.
- Adding a private customer-owned horse to the public website requires a separate clinic-review publication request.
- After a customer-owned horse is approved for public display, customers may not edit the public listing directly; each proposed public-detail change requires a separate administrator-approved update request.

## Mare Information

Provide the same fields listed for stallions, plus:

- Production record or previous foals
- Embryo transfer program status
- Donor or recipient designation
- Status: available for sale, available for service, or display only

## Booking and Service Rules

- Confirm the customer sign-in and registration flow required before booking
- Consultation working hours and the 15-minute appointment schedule
- How unavailable appointment slots should be displayed (hidden or marked unavailable)
- Flexible date and duration rules for frozen semen storage and the two boarding services
- Any service-specific booking flow, including horse attendance and transport requirements
- Mare booking-conflict rules; this remains unresolved and must be confirmed before enforcing conflicts
- No general daily service-capacity limit is required; confirm any specific service restrictions
- Full-payment and installment requirements; the external provider determines installment eligibility
- Booking confirmation workflow and responsible staff

## Transport, Delivery, and Field Visits

- Areas covered by the clinic
- Available vehicle types
- Transport and horse-safety conditions
- Cost calculation method: distance or zone
- Scope and conditions of field vaccination services

## Booking and Service Tracking

- Working hours
- Available appointments
- Booking confirmation responsibility and response time
- Approval or modification of the proposed tracking stages
- Responsible staff for updating each stage
- Which results are visible to customers
- Which customer-visible updates and results may be shared
- WhatsApp account/provider details; WhatsApp is the primary customer channel
- Whether in-website notifications should accompany WhatsApp updates

## Payment and Invoices

- Required payment methods
- Full-payment rules; installment provider and any eligibility or transaction restrictions
- Preferred payment gateway
- Invoice requirements, verified with the clinic's chartered accountant
- Preferred bank account or payment provider
- The project team integrates the external installment provider but does not manage or collect installments

## Marketing and Educational Content

- General clinic videos for FLA Clinic News
- Event and auction announcements (informational only; no online auction or sales management)
- News and initiatives
- Seasonal offers
- Educational articles, FAQs, and general educational content are postponed

## Horse Video Files and Storage

- The Media Library is an independent website section; horse videos may also appear on horse profiles
- Horse-related video files for attachment to horse profiles
- Approximately 1-2 video files per horse for the estimated 25-30 horse catalogue
- Video file format, expected size, and quality requirements to estimate storage
- Confirmed storage and file-delivery approach
- Do not provide YouTube embeds, external video links, or on-site video players for horse videos; the presentation method remains to be confirmed

## Contact Information

- Exact address
- Clinic location on a map
- Phone, WhatsApp, and email
- Working hours
- Social media links

## Legal and Content Rights

- Privacy policy and terms and conditions
- Agreement on whether the implementing company prepares these documents
- Horse owners' consent to publish photos and names
- Rights to external photos, videos, and materials

## Administration and Historical Records

- The project team defines three administrative permission levels
- Identify the person who will administer the website initially
- No historical booking data will be migrated; new booking records start at platform launch

## Bilingual Content

- The project team translates clinic-provided content into English
- The clinic reviews and approves English translations

## Content That Can Be Added Later

After the Admin Dashboard is available, the clinic can gradually add or update:

- Clinic story, vision, team, qualifications, accreditations, partners, achievements, and testimonials
- The full horse inventory, pedigrees, achievements, offspring, and production records
- Detailed service descriptions, preparation instructions, photos, and videos
- Packages, detailed pricing, offers, and service-specific policies before those services go live
- Clinic news, initiatives, announcements, and media
- Transportation coverage and pricing before transportation bookings are enabled
