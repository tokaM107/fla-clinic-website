import { useTranslations } from "next-intl";
import styles from "../staff.module.css";

export default function PaymentsPage() {
  const t = useTranslations("StaffSidebar");

  return <h1 className={styles.pageTitle}>{t("payments")}</h1>;
}
