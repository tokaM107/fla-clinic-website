import { useTranslations } from "next-intl";
import styles from "../staff.module.css";

export default function BookingsPage() {
  const t = useTranslations("StaffSidebar");

  return <h1 className={styles.pageTitle}>{t("bookings")}</h1>;
}
