import {Link} from "@/i18n/navigation";
import {getTranslations} from "next-intl/server";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import ThemeToggle from "@/components/ThemeToggle";

export default async function Navigation() {
  const t = await getTranslations("navigation");

  return (
    <nav className="flex flex-wrap items-center gap-3 p-4">
      <Link href="/">{t("home")}</Link>
      <Link href="/about">{t("about")}</Link>
      <Link href="/services">{t("services")}</Link>
      <Link href="/contact">{t("contact")}</Link>
      <LocaleSwitcher />
      <ThemeToggle />
    </nav>
  );
}
