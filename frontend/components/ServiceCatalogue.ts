export interface Service {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  policy_ar: string | null;
  policy_en: string | null;
  base_price: string | null;
  currency: string | null;
  price_unit: "session" | "month" | null;
  bookable: boolean;
}

export interface StaffService extends Service {
  published: boolean;
  booking_location_required: boolean;
  booking_method: string | null;
  catalogue_price_note: string | null;
}

export function servicePrice(service: Service, locale: string) {
  if (service.base_price === null || !service.currency) return null;
  return new Intl.NumberFormat(locale, {
    style: "currency", currency: service.currency,
  }).format(Number(service.base_price));
}
