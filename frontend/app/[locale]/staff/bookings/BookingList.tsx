import StaffPageHeading from "@/components/staff/StaffPageHeading";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import StaffSignIn from "@/components/staff/StaffSignIn";
import tableStyles from "@/components/staff/HorseTable.module.css";
import { getBookingData, type BookingPayment, type StaffBooking } from "./booking-data";

export default async function BookingList({ payments = false }: { payments?: boolean }) {
  const sidebar = await getTranslations("StaffSidebar");
  const t = await getTranslations("StaffBookings");
  const actions = await getTranslations("BookingActions");
  const locale = (await getLocale()) === "ar" ? "ar" : "en";
  const format = await getFormatter();
  const result = payments
    ? await getBookingData<BookingPayment[]>("/payments")
    : await getBookingData<StaffBooking[]>("");

  if (result.status === "signIn") return <StaffSignIn />;
  if (result.status !== "ok") return <p role="alert">{t(result.status)}</p>;

  const title = sidebar(payments ? "payments" : "bookings");
  const rows: (BookingPayment | StaffBooking)[] = result.data;
  const statusTitle = t(payments ? "paymentStatus" : "bookingStatus");
  const valueTitle = t(payments ? "bookedTotal" : "service");

  return (
    <section>
      <StaffPageHeading title={title} />
      {payments && <p className="mb-5">{t("revenueNotice")}</p>}
      {rows.length === 0 ? (
        <p>{t(payments ? "noPayments" : "noBookings")}</p>
      ) : (
        <table className={tableStyles.table} aria-label={title} role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">{t("reference")}</th>
              <th scope="col" role="columnheader">{t("customer")}</th>
              <th scope="col" role="columnheader">{valueTitle}</th>
              <th scope="col" role="columnheader">{statusTitle}</th>
              <th scope="col" role="columnheader">{t("created")}</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row) => (
              <tr key={row.id} role="row">
                <th scope="row" role="rowheader">
                  <Link className={tableStyles.recordLink} href={`/staff/bookings/${row.id}`}>
                    {t("booking", { id: row.id })}
                  </Link>
                </th>
                <td role="cell" data-label={t("customer")}>
                  <Link className={tableStyles.recordLink} href={`/staff/customers/${row.customer_id}`}>
                    <bdi>{row.customer_name}</bdi>
                  </Link>
                </td>
                <td role="cell" data-label={valueTitle}>
                  {"service_name_ar" in row
                    ? <bdi>{locale === "ar" ? row.service_name_ar : row.service_name_en}</bdi>
                    : row.booked_total ?? "—"}
                </td>
                <td role="cell" data-label={statusTitle}>
                  {"status_label" in row
                    ? row.status === "requested" && row.reviewed_at && row.payment_status === "pending"
                      ? actions("awaitingPayment")
                      : row.status_label?.[locale] || row.status
                    : row.payment_label?.[locale] || row.payment_status || "—"}
                </td>
                <td role="cell" data-label={t("created")}>
                  {format.dateTime(new Date(row.created_at), { dateStyle: "medium", timeZone: "UTC" })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
