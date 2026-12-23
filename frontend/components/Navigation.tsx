import {Link} from "@/i18n/navigation";
import {getTranslations} from "next-intl/server";
import LocaleSwitcher from "@/components/LocaleSwitcher";

export default async function Navigation() {
  const t = await getTranslations("navigation");

  return (
    <nav>
      <Link href="/">{t("home")}</Link>
      <Link href="/about">{t("about")}</Link>
      <Link href="/services">{t("services")}</Link>
      <Link href="/contact">{t("contact")}</Link>
        <LocaleSwitcher />
    </nav>
  );
}