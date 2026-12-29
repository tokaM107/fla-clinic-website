import StaffPageHeading from "@/components/staff/StaffPageHeading";
import { getFormatter, getTranslations } from "next-intl/server";
import RecentBookings, { type RecentBooking } from "@/components/staff/RecentBookings";
import StaffSignIn from "@/components/staff/StaffSignIn";
import StatCard from "@/components/staff/StatCard";
import { getStaffAccess } from "./staff-access";
import styles from "./staff.module.css";

type Dashboard = {
  horse_count: number;
  booking_count: number;
  customer_count: number;
  recent_bookings: RecentBooking[];
};

export default async function StaffDashboard() {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;

  const t = await getTranslations("StaffDashboard");
  const format = await getFormatter();
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
  let dashboard: Dashboard | null = null;
  let needsSignIn = false;

  try {
    const response = await fetch(`${backendUrl}/api/staff/dashboard`, {
      headers: { Cookie: access.cookie },
      cache: "no-store",
    });
    if (response.status === 401) {
      needsSignIn = true;
    } else if (response.ok) {
      dashboard = await response.json();
    }
  } catch {
    dashboard = null;
  }

  if (needsSignIn) return <StaffSignIn />;

  return (
    <section>
      <StaffPageHeading title={t("title")} />
      {dashboard ? (
        <>
          <div className={styles.statsGrid}>
            <StatCard
              href="/staff/horses"
              title={t("totalHorses")}
              value={format.number(dashboard.horse_count)}
            />
            <StatCard
              href="/staff/bookings"
              title={t("bookings")}
              value={format.number(dashboard.booking_count)}
            />
            <StatCard
              href="/staff/customers"
              title={t("customers")}
              value={format.number(dashboard.customer_count)}
            />
            <StatCard
              href="/staff/payments"
              title={t("revenue")}
              value={t("unavailable")}
            />
          </div>
          <RecentBookings bookings={dashboard.recent_bookings} />
        </>
      ) : (
        <p role="alert">{t("error")}</p>
      )}
    </section>
  );
}
