"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { staffSection } from "./staff-navigation";
import MobileNavigation from "./MobileNavigation";
import styles from "./Header.module.css";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { useTranslations } from "next-intl";

export default function Header({ displayName }: { displayName: string }) {
  const t = useTranslations("staffHeader");
  const sidebar = useTranslations("StaffSidebar");
  const section = staffSection(usePathname());
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <MobileNavigation />
        <nav className={styles.breadcrumb} aria-label={t("breadcrumb")}>
          <Link href="/staff">{t("title")}</Link>
          <span aria-hidden="true">/</span>
          <span className={styles.title}>{sidebar(section?.label ?? "dashboard")}</span>
        </nav>
      </div>

      <div className={styles.profile}>
        <LocaleSwitcher />
        <ThemeToggle />
        <div className={styles.account}><span className={styles.avatar} aria-hidden="true">
          {Array.from(displayName)[0]?.toLocaleUpperCase()}
        </span>
        <bdi className={styles.member} title={displayName}>{displayName}</bdi></div>
      </div>
    </header>
  );
}
