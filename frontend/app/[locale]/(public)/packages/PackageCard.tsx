import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localText, packageFeatures, priceText, type Package } from "./package-data";
import styles from "./packages.module.css";

export default async function PackageCard({ item, locale }: { item: Package; locale: string }) {
  const t = await getTranslations("Packages");
  const href = `/packages/${item.slug}`;
  const name = localText(item.name, locale);
  const features = packageFeatures(item, locale);
  const description = localText(item.description, locale);

  return (
    <article className={styles.card}>
      <h2><Link href={href}>{name}</Link></h2>
      <p className={styles.price}>{priceText(item.price, locale) ?? t("priceOnRequest")}</p>
      {description && <p className="line-clamp-3">{description}</p>}
      {features.length > 0 && (
        <ul className={styles.features}>
          {features.map((feature, index) => (
            <li key={`${index}-${feature}`}><span aria-hidden="true">✓</span>{feature}</li>
          ))}
        </ul>
      )}
      <div className={styles.actions}>
        <Link href={href} className={styles.detailsButton} aria-label={`${t("details")} · ${name}`}>
          {t("details")}
        </Link>
        <Link href={`${href}/book`} className={styles.button}>{t("request")}</Link>
      </div>
    </article>
  );
}
