import MobileNavigation from "./MobileNavigation";
import styles from "./Header.module.css";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import { useTranslations } from "next-intl";
    
export default function Header() {
  const t = useTranslations("staffHeader");
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <MobileNavigation />
        <h2 className={styles.title}>{t("title")}</h2>
      </div>

      <div className={styles.profile}>
          <LocaleSwitcher />
        <span className={styles.avatar}>S</span>
        <span className={styles.member}>{t("member")}</span>
      </div>
    </header>
  );
}