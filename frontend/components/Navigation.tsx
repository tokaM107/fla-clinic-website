import {Link} from "@/i18n/navigation";
import {getTranslations} from "next-intl/server";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import styles from "./Navigation.module.css";

export default async function Navigation() {
  const t = await getTranslations("navigation");

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <Link href="/" className={styles.brand}>FLA Clinic</Link>
        <div className={styles.links}>
          <Link href="/">{t("home")}</Link>
          <Link href="/about">{t("about")}</Link>
          <Link href="/services">{t("services")}</Link>
          <Link href="/packages">{t("packages")}</Link>
          <Link href="/contact">{t("contact")}</Link>
        </div>
        <div className={styles.controls}>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
