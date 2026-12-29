import type { Service } from "@/components/ServiceCatalogue";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { backendUrl, localText } from "../packages/package-data";
import styles from "../packages/packages.module.css";

async function getServices(): Promise<Service[] | null> {
  try {
    const response = await fetch(`${backendUrl}/api/services`, { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export default async function ServicesPage() {
  const [locale, navigation, t, services] = await Promise.all([
    getLocale(), getTranslations("navigation"), getTranslations("Packages"),
    getServices(),
  ]);

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <h1 className={styles.title}>{navigation("services")}</h1>
        {!services && <p role="alert" className="mt-4">{t("servicesError")}</p>}
        {services?.length === 0 && <p className="mt-4">{t("noPublishedServices")}</p>}
        <div className={styles.serviceList}>
          {services?.map((service) => {
            const name = localText({ ar: service.name_ar, en: service.name_en }, locale);
            const description = localText({ ar: service.description_ar, en: service.description_en }, locale);
            return (
              <section className={styles.serviceGroup} id={`service-${service.id}`} key={service.id}>
                <h2 className={styles.serviceHeading}><Link className="underline underline-offset-4" href={`/services/${service.slug}`}>{name}</Link></h2>
                {description && <p className="max-w-prose whitespace-pre-line">{description}</p>}
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
