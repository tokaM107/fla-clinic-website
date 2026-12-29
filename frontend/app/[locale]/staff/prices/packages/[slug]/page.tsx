import StaffPageHeading from "@/components/staff/StaffPageHeading";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { backendUrl, localText, packageFeatures, priceText, type Package } from "@/app/[locale]/(public)/packages/package-data";
import { getStaffAccess } from "../../../staff-access";
import PackageForm from "../../PackageForm";
import PackageFees, { type PackageFeeData } from "./PackageFees";
import PackagePublication from "./PackagePublication";
import styles from "../../../staff.module.css";

export default async function StaffPackageDetails({ params }: { params: Promise<{ slug: string }> }) {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;
  const { slug } = await params;
  const [locale, t, sidebar] = await Promise.all([
    getLocale(), getTranslations("Packages"), getTranslations("StaffSidebar"),
  ]);

  const response = await fetch(`${backendUrl}/api/staff/packages/${encodeURIComponent(slug)}`, {
    headers: { Cookie: access.cookie },
    cache: "no-store",
  }).catch(() => null);
  if (response?.status === 404) notFound();
  if (!response?.ok) return <p role="alert">{t("unavailable")}</p>;

  const item: Package & { published: boolean } = await response.json();
  const feeResponse = await fetch(`${backendUrl}/api/staff/packages/${encodeURIComponent(slug)}/fees`, {
    headers: { Cookie: access.cookie }, cache: "no-store",
  }).catch(() => null);
  const fees: PackageFeeData | null = feeResponse?.ok ? await feeResponse.json() : null;
  const description = localText(item.description, locale);
  const conditions = localText(item.conditions, locale);
  const policy = localText(item.policy, locale);
  const features = packageFeatures(item, locale);

  return (
    <section className="grid max-w-4xl gap-4">
      <Link href="/staff/prices" className="w-fit underline underline-offset-4">{sidebar("prices")}</Link>
      <StaffPageHeading title={localText(item.name, locale) ?? item.slug} />
      <dl className={styles.bookingDetails}>
        <div><dt>{t("transportMode")}</dt><dd>{t(item.transportMode === "none" ? "transportNone" : item.transportMode === "optional" ? "transportOptional" : "transportRequired")}</dd></div>
        <div><dt>{t("amount")}</dt><dd>{priceText(item.price, locale) ?? t("priceOnRequest")}</dd></div>
        <div><dt>{t("publicationStatus")}</dt><dd>{t(item.published ? "published" : "draft")}</dd></div>
      </dl>
      <PackageForm item={item} />
      {fees ? <PackageFees slug={slug} data={fees} transport={item.transportMode !== "none"} /> : <p role="alert">{t("unavailable")}</p>}
      <PackagePublication slug={slug} published={item.published} />
      {(description || conditions || policy || features.length > 0) && (
        <div className="grid gap-4 rounded-xl border border-line bg-surface p-5">
          {description && <p className="whitespace-pre-line">{description}</p>}
          {features.length > 0 && (
            <div>
              <h2 className="text-xl font-bold">{t("features")}</h2>
              <ul className="list-disc ps-5">{features.map((feature, i) => <li key={`${i}-${feature}`}>{feature}</li>)}</ul>
            </div>
          )}
          {policy && <div><h2 className="text-xl font-bold">{t("policy")}</h2><p className="whitespace-pre-line">{policy}</p></div>}
          {conditions && <div><h2 className="text-xl font-bold">{t("conditions")}</h2><p className="whitespace-pre-line">{conditions}</p></div>}
        </div>
      )}
    </section>
  );
}
