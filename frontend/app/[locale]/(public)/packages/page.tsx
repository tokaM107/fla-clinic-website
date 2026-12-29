import { getLocale, getTranslations } from "next-intl/server";
import { getPublishedPackages } from "./package-data";
import PackageCard from "./PackageCard";
import styles from "./packages.module.css";

export default async function PackagesPage() {
  const [locale, t, items] = await Promise.all([
    getLocale(), getTranslations("Packages"), getPublishedPackages(),
  ]);

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <h1 className={styles.title}>{t("title")}</h1>
        {items === null && <p role="alert" className="mt-6">{t("unavailable")}</p>}
        {items?.length === 0 && <p className="mt-6">{t("empty")}</p>}
        {!!items?.length && (
          <div className={styles.grid}>
            {items.map((item) => <PackageCard key={item.id} item={item} locale={locale} />)}
          </div>
        )}
      </div>
    </main>
  );
}
