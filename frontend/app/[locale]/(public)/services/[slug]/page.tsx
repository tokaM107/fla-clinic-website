import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { servicePrice, type Service } from "@/components/ServiceCatalogue";
import { backendUrl } from "../../packages/package-data";
import styles from "../../packages/packages.module.css";

export default async function ServiceDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [locale, navigation, t, fields, response] = await Promise.all([
    getLocale(), getTranslations("navigation"), getTranslations("StaffServices"), getTranslations("Packages"),
    fetch(`${backendUrl}/api/services/${encodeURIComponent(slug)}`, { cache: "no-store" }).catch(() => null),
  ]);
  if (response?.status === 404) notFound();
  if (!response?.ok) return <main className={styles.page}><p role="alert">{t("error")}</p></main>;

  const service: Service = await response.json();
  const name = locale === "ar" ? service.name_ar : service.name_en;
  const description = locale === "ar" ? service.description_ar : service.description_en;
  const policy = locale === "ar" ? service.policy_ar : service.policy_en;
  const price = servicePrice(service, locale);

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <Link href="/services" className="underline underline-offset-4">{navigation("services")}</Link>
        <div className={styles.details}>
          <h1 className={styles.title}>{name}</h1>
          <section className={styles.card}>
            {description && <p className="whitespace-pre-line">{description}</p>}
            {price && <p className={styles.price}>{price}{service.price_unit && ` / ${t(service.price_unit)}`}</p>}
            {policy && <div><h2>{fields("policy")}</h2><p className="whitespace-pre-line">{policy}</p></div>}
          </section>
        </div>
      </div>
    </main>
  );
}
