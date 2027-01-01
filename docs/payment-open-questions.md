# Payment open questions

The clinic has not confirmed payment and invoicing rules. The implementation uses the placeholders below only for the simulated development flow. Production payments remain disabled until the clinic answers these questions and a real provider is selected and configured.

| Decision | Current placeholder | Needed from clinic |
| --- | --- | --- |
| Full payment or deposit | `PLACEHOLDER`: full payment | Confirm whether customers pay the full amount or a deposit. |
| Deposit value | `PLACEHOLDER`: none; deposit is not enabled | If deposits are used, provide the amount or percentage and rounding rules. |
| Pay before or after clinic approval | `PLACEHOLDER`: payment before clinic approval; booking is confirmed only after both verified payment and clinic approval | Confirm the required order and what customers should see while awaiting approval. |
| Appointment hold duration | `PLACEHOLDER`: 10 minutes | Confirm the hold duration and expiry behavior. |
| Payment methods | `PLACEHOLDER`: simulated card-like test flow only; no real payment method is available | Select supported provider methods and any installment provider. |
| VAT treatment | `PLACEHOLDER`: no VAT added or calculated | Confirm VAT applicability, inclusive/exclusive pricing, and invoice requirements. |
| Cancellation rules | `PLACEHOLDER`: no automatic cancellation or refund behavior | Define cancellation windows, staff actions, and customer communication. |
| Refund rules | `PLACEHOLDER`: no automatic refunds; staff/provider process is not implemented | Define eligibility, approvals, timing, and how refunds are recorded. |

## Current implementation limits

- Fake payments and test invoices are development-only. Both adapters reject production mode.
- Payment amounts use the booking's server-created price snapshot in integer halalas and SAR. Client-supplied prices are ignored.
- A late successful payment after its appointment hold expires is flagged for staff review and does not confirm the booking.
- Test invoices are explicitly marked as test documents and are not tax invoices.
- No card details are accepted, stored, or logged. No automatic refunds are implemented.
- The selected real payment and invoice providers, credentials, webhook authentication details, settlement behavior, and production configuration remain open.
