"use client";
import styles from "./Sidebar.module.css";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const menuGroups = [
  {
    label: "operations",
    items: [
      { label: "bookings", href: "/staff/bookings" },
      { label: "appointments", href: "/staff/appointments" },
      { label: "customers", href: "/staff/customers" },
      { label: "tracking", href: "/staff/tracking" },
      { label: "payments", href: "/staff/payments" },
    ],
  },
  {
    label: "catalogue",
    items: [
      { label: "horses", href: "/staff/horses" },
      { label: "services", href: "/staff/services" },
    ],
  },
  {
    label: "content",
    items: [
      { label: "media", href: "/staff/media" },
      { label: "news", href: "/staff/news" },
    ],
  },
  {
    label: "communications",
    items: [{ label: "notifications", href: "/staff/notifications" }],
  },
  {
    label: "administration",
    items: [{ label: "users", href: "/staff/users" }],
  },
];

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
        <h2 className={styles.title}>FLA Clinic</h2>
        {onClose && (
          <button type="button" className={styles.closeButton} aria-label={t("closeMenu")} onClick={onClose}>
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>

      <nav className={styles.menu} aria-label={t("navigation")}>
        {renderLink({ label: "dashboard", href: "/staff" })}
        {menuGroups.map((group) => (
          <div key={group.label} className={styles.group}>
            <h3 className={styles.groupTitle}>{t(group.label)}</h3>
            {group.items.map(renderLink)}
          </div>
        ))}
      </nav>
    </aside>
  );
}
