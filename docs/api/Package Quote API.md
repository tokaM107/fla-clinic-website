# Package quote API

A signed-in customer can request an estimate with `POST /api/packages/:slug/quote` for an independently published package.

```json
{
  "horseIds": ["4", "7"],
  "transport": { "regionCode": "riyadh" }
}
```

Send the selected mare and any applicable stallion. Include transport only when offered for the package. A configured region code selects an approved flat fee. An empty transport object asks the clinic to confirm the route and fee.

- `lines` lists the package price and applicable configured horse and transport fees. Amounts are decimal strings with currency.
- `estimate` is available when the inputs and configured fees are complete and use one currency.
- The response always has `status: "requires_review"` and `total: null`. The clinic sets the final amount and sends the payment request after review.
- Missing or mixed-currency pricing and missing horse selection are identified in `reasons`. The API does not infer a location boundary or distance.
- Anonymous callers receive `401`. Other roles without customer access receive `403`. Unavailable packages return `404`. Invalid input and inaccessible horses return `400`.

Rates come from `package_horse_fees` and `package_transport_fees`. Staff can set approved rates on the package details page in Packages and Pricing. A customer can select a configured transport region or leave the region for clinic review. Configure transport and whether a stallion fee is required per package. The 25 December catalogue lists 100 SAR inside Al Rahmaniyah and 3 SAR/km outside, with the geographic boundary and distance measurement still requiring confirmation. Until those rules are confirmed, routes without a configured fee go to clinic review.

Submit a package request using `POST /api/bookings` with `packageId`, the horse selections, `schedule: { "kind": "request" }`, and `details.requestText`. The booking stores the package and current inclusions with status `requested`. Final price and payment status are unset at submission.
