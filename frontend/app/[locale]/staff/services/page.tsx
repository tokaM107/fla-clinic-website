import type { StaffService } from "@/components/ServiceCatalogue";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { getStaffAccess } from "../staff-access";
import BookingToggle from "./BookingToggle";
import ServiceForm from "./[slug]/ServiceForm";
import styles from "./services.module.css";

export default async function ServicesPage() {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;
  const [locale, t, sidebar, fields] = await Promise.all([
    getLocale(), getTranslations("StaffServices"), getTranslations("StaffSidebar"), getTranslations("Packages"),
  ]);
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
  const response = await fetch(`${backendUrl}/api/staff/services`, {
    headers: { Cookie: access.cookie },
    cache: "no-store",
  }).catch(() => null);
  const services: StaffService[] | null = response?.ok ? await response.json() : null;

  return (
    <section className={styles.page}>
      <header className={styles.intro}>
        <div>
          <h1>{t("title")}</h1>
          <p>{t("intro")}</p>
        </div>
        <div className={styles.toolbar}>
          <Link className="rounded-full border border-input-line px-4 py-2 font-semibold" href="/staff/prices">
            {sidebar("prices")}
          </Link>
        </div>
        <ServiceForm />
      </header>
      <div className={styles.catalogue}>
        <h2>{t("directory")}{services && <span className={styles.count}>{services.length}</span>}</h2>
        {services === null ? <p className="p-4" role="alert">{t("error")}</p> : services.length === 0 ? <p className="p-4">{t("empty")}</p> : (
          <table className={styles.table}>
            <thead><tr>
              {[sidebar("services"), t("schedule"), t("location"), fields("publicationStatus"), t("actions")].map((label) => (
                <th key={label} scope="col">{label}</th>
              ))}
            </tr></thead>
            <tbody>
              {services.map((service) => {
                const name = locale === "ar" ? service.name_ar : service.name_en;
                const method = service.booking_method;
                const schedule = method === "appointment" || method === "flexible" || method === "breeding" || method === "request" ? method : method === null ? "contact" : "unconfigured";
                return (
                  <tr key={service.id}>
                    <th scope="row">{name}</th>
                    <td data-label={t("schedule")}>{t(schedule)}</td>
                    <td data-label={t("location")}>{t(service.booking_location_required ? "requiresLocation" : "locationNotRequired")}</td>
                    <td data-label={fields("publicationStatus")}>
                      <span className={`${styles.badge} ${service.published ? styles.published : ""}`}>{t(service.published ? "published" : "unpublished")}</span>
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <Link href={`/staff/services/${service.slug}`} className="rounded-full border border-input-line px-3 py-1.5 text-sm">
                          {t("edit")}
                        </Link>
                        {(service.bookable || (service.published && method && schedule !== "unconfigured")) && (
                          <BookingToggle slug={service.slug} bookable={service.bookable} />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
