import StaffPageHeading from "@/components/staff/StaffPageHeading";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { servicePrice, type StaffService } from "@/components/ServiceCatalogue";
import { getStaffAccess } from "../../staff-access";
import styles from "../../staff.module.css";
import ServiceForm from "./ServiceForm";

export default async function StaffServiceDetails({ params }: { params: Promise<{ slug: string }> }) {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;
  const { slug } = await params;
  const [locale, t, fields, sidebar] = await Promise.all([
    getLocale(), getTranslations("StaffServices"), getTranslations("Packages"), getTranslations("StaffSidebar"),
  ]);
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
  const response = await fetch(`${backendUrl}/api/staff/services/${encodeURIComponent(slug)}`, {
    headers: { Cookie: access.cookie }, cache: "no-store",
  }).catch(() => null);
  if (response?.status === 404) notFound();
  if (!response?.ok) return <p role="alert">{t("error")}</p>;

  const service: StaffService = await response.json();
  const name = locale === "ar" ? service.name_ar : service.name_en;
  const description = locale === "ar" ? service.description_ar : service.description_en;
  const policy = locale === "ar" ? service.policy_ar : service.policy_en;
  const price = servicePrice(service, locale);

  return (
    <section className="grid max-w-4xl gap-4">
      <Link href="/staff/services" className="w-fit underline underline-offset-4">{sidebar("services")}</Link>
      <StaffPageHeading title={name} />
      <dl className={styles.bookingDetails}>
        <div><dt>{fields("publicationStatus")}</dt><dd>{t(service.published ? "published" : "unpublished")}</dd></div>
        <div><dt>{fields("amount")}</dt><dd>{price ?? fields("priceOnRequest")}{price && service.price_unit && ` / ${t(service.price_unit)}`}</dd></div>
        <div><dt>{t("bookingAvailability")}</dt><dd>{t(service.published && service.bookable ? "bookable" : "notBookable")}</dd></div>
      </dl>
      {description && <p className="whitespace-pre-line">{description}</p>}
      {policy && <div><h2 className="text-xl font-bold">{fields("policy")}</h2><p className="whitespace-pre-line">{policy}</p></div>}
      {service.catalogue_price_note && (
        <p className="rounded border border-line bg-subtle p-3">{t("sourcePrice")} <bdi>{service.catalogue_price_note}</bdi></p>
      )}
      <ServiceForm service={service} />
    </section>
  );
}
