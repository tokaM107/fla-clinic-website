import MobileNavigation from "./MobileNavigation";
import styles from "./Header.module.css";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { useTranslations } from "next-intl";

export default function Header({ displayName }: { displayName: string }) {
  const t = useTranslations("staffHeader");
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <MobileNavigation />
        <h2 className={styles.title}>{t("title")}</h2>
      </div>

      <div className={styles.profile}>
        <LocaleSwitcher />
        <ThemeToggle />
        <span className={styles.avatar} aria-hidden="true">
          {Array.from(displayName)[0]?.toLocaleUpperCase()}
        </span>
        <bdi className={styles.member} title={displayName}>{displayName}</bdi>
      </div>
    </header>
  );
}
