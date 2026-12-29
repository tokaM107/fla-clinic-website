import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import StaffPageHeading from "@/components/staff/StaffPageHeading";
import table from "@/components/staff/HorseTable.module.css";
import { getStaffAccess } from "../staff-access";
import PackageForm from "./PackageForm";

type StaffPackage = {
  slug: string;
  name_ar: string;
  name_en: string;
  published: boolean;
  price: string | null;
  currency: string | null;
  quote_transport_mode: "none" | "optional" | "required";
};

export default async function PricesPage() {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;
  const [locale, t, sidebar] = await Promise.all([
    getLocale(), getTranslations("Packages"), getTranslations("StaffSidebar"),
  ]);
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
  const response = await fetch(`${backendUrl}/api/staff/packages`, {
    headers: { Cookie: access.cookie },
    cache: "no-store",
  }).catch(() => null);
  const catalogue: StaffPackage[] | null = response?.ok ? await response.json() : null;

  return (
    <section>
      <StaffPageHeading title={sidebar("prices")} />
      {catalogue === null ? <p role="alert">{t("unavailable")}</p> : (
        <div className="grid gap-4">
          <PackageForm />
          {catalogue.length ? (
            <table className={table.table} aria-label={sidebar("prices")}>
              <thead><tr>
                {[t("title"), t("amount"), t("transportMode"), t("publicationStatus"), t("edit")].map((label) => (
                  <th key={label} scope="col">{label}</th>
                ))}
              </tr></thead>
              <tbody>
                {catalogue.map((item) => {
                  const name = locale === "ar" ? item.name_ar : item.name_en;
                  const url = `/staff/prices/packages/${item.slug}`;
                  const amount = item.price === null || !item.currency ? t("priceOnRequest") :
                    new Intl.NumberFormat(locale, { style: "currency", currency: item.currency }).format(Number(item.price));
                  const transport = item.quote_transport_mode === "required" ? "transportRequired" :
                    item.quote_transport_mode === "optional" ? "transportOptional" : "transportNone";
                  return (
                    <tr key={item.slug}>
                      <th scope="row"><Link className={table.recordLink} href={url}>{name}</Link></th>
                      <td data-label={t("amount")}>{amount}</td>
                      <td data-label={t("transportMode")}>{t(transport)}</td>
                      <td data-label={t("publicationStatus")}>
                        <span className={item.published ? table.published : table.private}>{t(item.published ? "published" : "draft")}</span>
                      </td>
                      <td><Link className="rounded-full border border-input-line px-3 py-1.5 text-sm" href={url}>{t("edit")}</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : <p>{t("noStaffPackages")}</p>}
        </div>
      )}
    </section>
  );
}
