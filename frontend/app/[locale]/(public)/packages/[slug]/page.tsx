import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getPackage, localText, packageFeatures, priceText } from "../package-data";
import styles from "../packages.module.css";

export default async function PackageDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [item, locale, t] = await Promise.all([
    getPackage(slug), getLocale(), getTranslations("Packages"),
  ]);
  if (!item) notFound();
  const features = packageFeatures(item, locale);
  const description = localText(item.description, locale);
  const conditions = localText(item.conditions, locale);
  const policy = localText(item.policy, locale);

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <Link href="/packages" className="underline underline-offset-4">{t("back")}</Link>
        <div className={styles.details}>
          <h1 className={styles.title}>{localText(item.name, locale)}</h1>
          <section className={styles.card}>
            <p className={styles.price}>{priceText(item.price, locale) ?? t("priceOnRequest")}</p>
            {description && <p className="whitespace-pre-line">{description}</p>}
            {features.length > 0 && (
              <div>
                <h2>{t("features")}</h2>
                <ul className={styles.features}>
                  {features.map((feature, index) => (
                    <li key={`${index}-${feature}`}><span aria-hidden="true">✓</span>{feature}</li>
                  ))}
                </ul>
              </div>
            )}
            {conditions && (
              <div><h2>{t("conditions")}</h2><p className="whitespace-pre-line">{conditions}</p></div>
            )}
            {policy && (
              <div><h2>{t("policy")}</h2><p className="whitespace-pre-line">{policy}</p></div>
            )}
            <div className={styles.actions}>
              <Link href={`/packages/${item.slug}/book`} className={styles.button}>{t("request")}</Link>
              <p className={styles.meta}>{t("reviewBeforePayment")}</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
