import { getStaffAccess } from "../staff-access";

type Localized = { ar: string; en: string };

export type BookingPayment = {
  id: string;
  customer_id: string;
  customer_name: string;
  payment_status: string | null;
  payment_label: Localized | null;
  booked_total: string | null;
  created_at: string;
};

export type StaffBooking = BookingPayment & {
  booking_method: string;
  reviewed_at: string | null;
  booked_currency: string | null;
  payment_reference: string | null;
  invoice_reference: string | null;
  service_name_ar: string;
  service_name_en: string;
  status: string;
  status_label: Localized;
  service_id?: string | null;
  package_inclusions?: { ar: string | null; en: string | null } | null;
  package_name_ar: string | null;
  package_name_en: string | null;
  starts_at: string | null;
  ends_at: string | null;
  requested_date: string | null;
  duration_minutes: number | null;
  location: string | null;
  request_details: string | null;
  horses: { id: string; name_ar: string | null; name_en: string | null }[];
};

type BookingResult<T> =
  | { status: "ok"; data: T }
  | { status: "signIn" | "forbidden" | "notFound" | "error" };

export async function getBookingData<T>(path: string): Promise<BookingResult<T>> {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return { status: access.status };

  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
  try {
    const response = await fetch(`${backendUrl}/api/staff/bookings${path}`, {
      headers: { Cookie: access.cookie },
      cache: "no-store",
    });
    if (response.status === 401) return { status: "signIn" };
    if (response.status === 403) return { status: "forbidden" };
    if (response.status === 404 || response.status === 400) return { status: "notFound" };
    if (!response.ok) return { status: "error" };
    return { status: "ok", data: await response.json() };
  } catch {
    return { status: "error" };
  }
}
