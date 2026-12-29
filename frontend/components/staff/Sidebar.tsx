"use client";
import styles from "./Sidebar.module.css";
import { Link, usePathname } from "@/i18n/navigation";
import SwitchAccount from "./SwitchAccount";
import { useTranslations } from "next-intl";

import { staffMenuGroups } from "./staff-navigation";

type SidebarProps = {
  onNavigate?: () => void;
  onClose?: () => void;
};

export default function Sidebar({ onNavigate, onClose }: SidebarProps) {
  const pathname = usePathname();
  const t = useTranslations("StaffSidebar");
  function renderLink(item: { label: string; href: string }) {
    const isActive =
      pathname === item.href ||
      (item.href !== "/staff" && pathname.startsWith(`${item.href}/`));
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        className={isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}
        aria-current={pathname === item.href ? "page" : undefined}
      >
        {t(item.label)}
      </Link>
    );
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <Link href="/staff" onClick={onNavigate} className={styles.brandLink}>
          <span className={styles.brandMark} aria-hidden="true">FLA</span>
          <span><strong className={styles.title}>{t("portal")}</strong><small>{t("portalDescription")}</small></span>
        </Link>
        {onClose && (
          <button type="button" className={styles.closeButton} aria-label={t("closeMenu")} onClick={onClose}>
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>

      <nav className={styles.menu} aria-label={t("navigation")}>
        {renderLink({ label: "dashboard", href: "/staff" })}
        {staffMenuGroups.map((group) => (
          <div key={group.label} className={styles.group}>
            <h3 className={styles.groupTitle}>{t(group.label)}</h3>
            {group.items.map(renderLink)}
          </div>
        ))}
      </nav>
      <footer className={styles.footer}>
        <Link href="/" onClick={onNavigate}>{t("publicSite")}</Link>
        <SwitchAccount variant="signOut" />
      </footer>
    </aside>
  );
}
