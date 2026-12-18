# AGENTS.md

## Project Overview

This repository contains the Clinic FLA bilingual web platform for a Saudi veterinary clinic specializing in horses and breeding services.

The platform includes:

- A public bilingual website
- Stallion and mare profiles
- Horse comparison
- Service packages and pricing
- Booking and payment flows
- Customer accounts and service tracking
- An administrative dashboard
- Media, article, auction, and sales management

## Documentation Authority

Use these files when requirements are unclear:

- [SRS](docs/SRS/SRS.md): primary requirements document
- [Platform Design](docs/diagrams/Platform%20Design.md): architecture and workflow diagrams
- [Client Information Checklist](docs/SRS/Client%20Information%20Checklist.md): content and configuration inputs
- [Open Questions](docs/Open%20Questions.md): unresolved clinic, operations, finance, and deployment decisions
- [One-Month Delivery Plan](docs/plan/FLA%20Clinic%20-%20One-Month%20Delivery%20Plan.md): delivery schedule and open decisions
- [Meeting minutes](docs/MOMs/FLA_Clinic_Meeting_Minutes_15-12-2026.md): decisions and unresolved clinic workflows
- [Harness Engineering Guide](docs/Harness%20Engineering%20Guide.md): developer workflow, testing, CI, and diagnostics guidance

Requirements in the SRS take precedence. The design document supplements the SRS and does not replace it.

## Confirmed Technology

- Frontend: Next.js
- Backend: NestJS
- Database: PostgreSQL
- Intended hosting provider: Hostinger
- Hosting topology and deployment method: not yet confirmed
- Payment gateway: not yet selected
- External email and notification providers: not yet final

Do not assume deployment details, payment providers, invoice providers, or third-party services that have not been confirmed.

## Repository Structure

- `frontend/`: Next.js public website and dashboards
- `backend/`: NestJS APIs and database integration
- `docs/SRS/`: requirements and client input documents
- `docs/diagrams/`: architecture and workflow design
- `docs/plan/`: delivery planning
- `assets/`: shared project assets
- `uiux/`: reference design PDFs and UI assets

Both application directories are currently placeholders until implementation starts.

## Localization and Accessibility

- Support Arabic and English.
- Implement RTL layout for Arabic and LTR layout for English.
- Remember the user's language preference.
- Keep route names and API identifiers language-neutral.
- Display Arabic and English horse names and headings when supplied.
- Ensure interfaces support desktop, tablet, and mobile.
- Preserve keyboard navigation and readable error states.
- Test both locales in all interactive booking flows.

## Security and Privacy

- Use HTTPS.
- Protect sessions and passwords.
- Never store payment card data.
- Handle card details through the configured payment gateway.
- Apply role-based access control for public, customer, clinic staff, and system administrator views.
- Do not expose customer-private or staff-only records through public APIs.
- Do not publish horse photos or names without owner consent.
- Keep private clinical notes out of customer-visible views.

## Data and Booking Rules

- Require a signed-in customer for bookings.
- Treat clinic-owned catalogue horses separately from customer-registered horses; customer requests to publish a horse require clinic approval.
- Customers cannot edit registered horse details directly; route changes through administrator-reviewed update requests.
- Show no more than five pedigree generations.
- Use 15-minute slots during clinic-configured consultation hours. Boarding and teasing use flexible requested dates and durations.
- Do not treat overlapping bookings for the same stallion as a conflict. Do not invent a mare-conflict rule; it remains unresolved.
- Do not enforce a general daily service-capacity cap; apply only clinic-approved service-specific restrictions.
- Validate booking data before saving or processing.
- Preserve booked prices when catalogue prices change later.
- Treat payment status, booking status, and service tracking as separate states.
- Apply clinic working hours and consultation availability.
- Hide optional service steps that do not apply, such as transport-only steps.
- Support full payments and installments through the selected external installment provider. Provider rules determine eligibility; the project does not manage or collect installments.
- Use WhatsApp as the primary customer notification and communication channel.
- In-website notifications may also be provided.
- The project team defines the three administrative permission levels.
- The project team translates clinic-provided content into English; the clinic reviews and approves translations.
- Keep service tracking updates text-only; staff may select a predefined status or enter text.
- Do not implement online auction, bidding, or sales transactions. Event and auction information is published as announcements only.
- Do not migrate historical bookings; records begin at platform launch.
- Make booking success and error states clear and testable.

## Media Rules

- Attach horse video files to horse profiles; do not use YouTube embeds, external video links, or on-site video players.
- Keep the Media Library independent from FLA Clinic News. Horse videos may appear in both the library and their horse profiles; general clinic videos may appear in FLA Clinic News.
- Confirm file sizes, storage limits, and the horse-video presentation method before implementation.
- Educational articles, FAQs, and general educational content are postponed.

## Development Guidelines

- Follow existing project conventions before introducing new patterns.
- Keep frontend and backend code separated in their respective directories.
- Build reusable components and structured, typed APIs.
- Prefer existing configuration and environment-variable patterns.
- Do not commit secrets or environment files.
- Use environment examples for required configuration.
- Add focused tests for behavior that could fail without explicit coverage.
- Do not add requirements or third-party dependencies that the project has not approved.

## Validation

Before completing an implementation task:

- Run the smallest relevant lint, type-check, build, or test command.
- Verify both Arabic and English behavior when the change affects the interface.
- Verify desktop and mobile behavior when the change affects layout.
- Verify authorization for customer and staff endpoints.
- Check that payment, booking, and tracking changes preserve existing behavior.
- Update directly related SRS or design documentation when requirements or architecture change.

## Status and Change Control

The SRS and Platform Design are currently under review and not yet fully accepted.

If implementation decisions conflict with the SRS:

1. Report the conflict.
2. Do not silently change the requirement.
3. Update the SRS or design document only with the user's approval.