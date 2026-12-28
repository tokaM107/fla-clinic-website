import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Horse } from "./Horse";
import { horseName } from "./useHorseLabels";
import styles from "./RecentBookings.module.css";

export type RecentBooking = {
  id: string;
  service?: { ar: string; en: string } | null;
  status?: { ar: string; en: string } | null;
  horses: Pick<Horse, "id" | "name_ar" | "name_en">[];
};

export default function RecentBookings({ bookings }: { bookings: RecentBooking[] }) {
  const t = useTranslations("StaffDashboard");
  const locale = useLocale() === "ar" ? "ar" : "en";

  return (
    <section className={styles.container}>
      <h2 id="recent-bookings">{t("recentBookings")}</h2>
      {bookings.length === 0 ? (
        <p>{t("noBookings")}</p>
      ) : (
        <table className={styles.table} aria-labelledby="recent-bookings">
          <thead>
            <tr>
              <th scope="col">{t("bookingId")}</th>
              <th scope="col">{t("horse")}</th>
              <th scope="col">{t("service")}</th>
              <th scope="col">{t("status")}</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>
                  <Link href={`/staff/bookings/${booking.id}`} className={styles.horse}>
                    {booking.id}
                  </Link>
                </td>
                <td>
                  {booking.horses.length === 0 ? "—" : booking.horses.map((horse) => (
                    <Link key={horse.id} href={`/staff/horses/${horse.id}`} className={styles.horse}>
                      <bdi>{horseName(horse, locale)}</bdi>
                    </Link>
                  ))}
                </td>
                <td><bdi>{booking.service?.[locale] || "—"}</bdi></td>
                <td>{booking.status?.[locale] || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
