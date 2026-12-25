import StatCard from "@/components/staff/StatCard";
import styles from "./staff.module.css";
import RecentBookings from "@/components/staff/RecentBookings";
import { useTranslations, useFormatter } from "next-intl";

export default function StaffDashboard() {
  const t = useTranslations("StaffDashboard");
  const format = useFormatter();
  return (
    <section>
      <h1 className={styles.pageTitle}>
        {t("title")}
      </h1>

      <p>{t("demoData")}</p>

      <div className={styles.statsGrid}>
        <StatCard title={t("totalHorses")} value={5} />

        <StatCard title={t("bookings")} value={25} />

        <StatCard title={t("customers")} value={12} />

        <StatCard
          title={t("revenue")}
          value={format.number(1200, {
            style: "currency",
            currency: "SAR",
          })}
        />
      </div>
      <RecentBookings />
    </section>
  );
}