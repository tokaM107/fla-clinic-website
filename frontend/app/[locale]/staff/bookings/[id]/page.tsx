import StaffPageHeading from "@/components/staff/StaffPageHeading";
import BookingActions from "./BookingActions";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import StaffSignIn from "@/components/staff/StaffSignIn";
import { horseName } from "@/components/staff/useHorseLabels";
import tableStyles from "@/components/staff/HorseTable.module.css";
import styles from "../../staff.module.css";
import { getBookingData, type StaffBooking } from "../booking-data";

function readFields(value: string | null) {
  if (!value) return {};
  try {
    const data = JSON.parse(value);
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {
    // Older records may store plain text.
  }
  return { text: value };
}

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations("StaffBookings");
  const result = /^[1-9]\d{0,18}$/.test(id)
    ? await getBookingData<StaffBooking>(`/${id}`)
    : { status: "notFound" as const };
  if (result.status === "signIn") return <StaffSignIn />;

  const back = (
    <Link href="/staff/bookings" className="underline underline-offset-4">
      {t("back")}
    </Link>
  );
  if (result.status !== "ok") {
    return <section>{back}<p role="alert">{t(result.status)}</p></section>;
  }

  const booking = result.data;
  const locale = (await getLocale()) === "ar" ? "ar" : "en";
  const format = await getFormatter();
  const packages = await getTranslations("Packages");
  const actions = await getTranslations("BookingActions");
  const packageName = locale === "ar" ? booking.package_name_ar : booking.package_name_en;
  const location = readFields(booking.location);
  const details = readFields(booking.request_details);
  const dateTime = (date: string) =>
    format.dateTime(new Date(date), { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

  const fields = [
    {
      label: t("customer"),
      value: (
        <Link href={`/staff/customers/${booking.customer_id}`} className={tableStyles.recordLink}>
          <bdi>{booking.customer_name}</bdi>
        </Link>
      ),
    },
    { label: t("bookingStatus"), value: booking.status === "requested" && booking.reviewed_at && booking.payment_status === "pending"
      ? actions("awaitingPayment")
      : booking.status_label?.[locale] || booking.status },
    { label: t("service"), value: booking.service_id !== null && (locale === "ar" ? booking.service_name_ar : booking.service_name_en) },
    { label: t("package"), value: packageName },
    { label: packages("features"), value: booking.package_inclusions?.[locale] },
    {
      label: t("horses"),
      value: booking.horses?.map((horse) => (
        <Link key={horse.id} href={`/staff/horses/${horse.id}`} className={tableStyles.recordLink}>
          <bdi>{horseName(horse, locale)}</bdi>
        </Link>
      )),
    },
    { label: t("createdAt"), value: dateTime(booking.created_at) },
    { label: t("startsAt"), value: booking.starts_at && dateTime(booking.starts_at) },
    { label: t("endsAt"), value: booking.ends_at && dateTime(booking.ends_at) },
    { label: t("requestedDate"), value: booking.requested_date },
    {
      label: t("duration"),
      value: booking.duration_minutes != null && format.number(booking.duration_minutes, {
        style: "unit", unit: "minute", unitDisplay: "long",
      }),
    },
    { label: t("location"), value: location.address || location.text },
    { label: t("region"), value: location.regionId && <bdi>{location.regionId}</bdi> },
    { label: t("locationNotes"), value: location.notes },
    { label: t("request"), value: details.requestText || details.text },
    { label: t("customerNote"), value: details.customerNote },
    { label: t("bookedTotal"), value: booking.booked_total && [booking.booked_total, booking.booked_currency].filter(Boolean).join(" ") },
    { label: actions("reviewedAt"), value: booking.reviewed_at && dateTime(booking.reviewed_at) },
    { label: t("paymentStatus"), value: booking.payment_label?.[locale] || booking.payment_status },
  ];

  return (
    <section>
      {back}
      <StaffPageHeading title={t("booking", { id: booking.id })} />
      <dl className={styles.bookingDetails}>
        {fields.map(({ label, value }) => {
          if (!value || (Array.isArray(value) && value.length === 0)) return null;
          return (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          );
        })}
      </dl>
      <BookingActions booking={booking} />
    </section>
  );
}
