import { useTranslations } from "next-intl";
import styles from "../staff.module.css";

export default function NotificationsPage() {
  const t = useTranslations("StaffSidebar");

  return <h1 className={styles.pageTitle}>{t("notifications")}</h1>;
}
