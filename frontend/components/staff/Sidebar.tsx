"use client";
import styles from "./Sidebar.module.css";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const menuItems = [
  { label: "dashboard", href: "/staff" },
  { label: "horses", href: "/staff/horses" },
  { label: "bookings", href: "/staff/bookings" },
  { label: "customers", href: "/staff/customers" },
  { label: "services", href: "/staff/services" },
  { label: "tracking", href: "/staff/tracking" },
  { label: "payments", href: "/staff/payments" },
  { label: "media", href: "/staff/media" },
  { label: "news", href: "/staff/news" },
  { label: "appointments", href: "/staff/appointments" },
  { label: "users", href: "/staff/users" },
  { label: "notifications", href: "/staff/notifications" },
];

type SidebarProps = {
  onNavigate?: () => void;
  onClose?: () => void;
};

export default function Sidebar({ onNavigate, onClose }: SidebarProps) {
  const pathname = usePathname();
  const t = useTranslations("StaffSidebar");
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
        {menuItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/staff" && pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`${styles.menuItem} ${isActive ? styles.active : ""
                }`}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {t(item.label)}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
