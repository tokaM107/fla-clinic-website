import { useTranslations } from "next-intl";
import styles from "../staff.module.css";

export default function AppointmentsPage() {
  const t = useTranslations("StaffSidebar");

  return <h1 className={styles.pageTitle}>{t("appointments")}</h1>;
}
