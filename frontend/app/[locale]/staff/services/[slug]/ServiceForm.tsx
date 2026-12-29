"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { StaffService } from "@/components/ServiceCatalogue";

const inputClass = "w-full rounded border border-input-line bg-surface p-2";
const buttonClass = "w-fit rounded bg-primary px-4 py-2 font-semibold text-on-primary disabled:opacity-50";

export default function ServiceForm({ service }: { service?: StaffService }) {
  const t = useTranslations("StaffServices");
  const fields = useTranslations("Packages");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [method, setMethod] = useState("");
  const contactOnly = service ? service.booking_method === null : method === "";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(false);
    setPending(true);
    try {
      const response = await fetch(service ? `/api/staff/services/${encodeURIComponent(service.slug)}` : "/api/staff/services", {
        method: service ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form), published: form.has("published"), bookable: form.has("bookable"), locationRequired: form.has("locationRequired") }),
      });
      if (!response.ok) {
        setError(true);
        return;
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4">
      <button type="button" className={buttonClass} disabled={pending} aria-expanded={open} onClick={() => setOpen(!open)}>
        {t(service ? "edit" : "add")}
      </button>
      {open && (
        <form onSubmit={save} className="grid gap-4 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 sm:p-6">
          <label className="grid gap-1">{fields("nameAr")}<input name="nameAr" defaultValue={service?.name_ar} dir="rtl" className={inputClass} required maxLength={160} /></label>
          <label className="grid gap-1">{fields("nameEn")}<input name="nameEn" defaultValue={service?.name_en} dir="ltr" className={inputClass} required maxLength={160} /></label>
          {([
            ["descriptionAr", service?.description_ar, "rtl"], ["descriptionEn", service?.description_en, "ltr"],
            ["policyAr", service?.policy_ar, "rtl"], ["policyEn", service?.policy_en, "ltr"],
          ] as const).map(([field, value, direction]) => (
            <label key={field} className="grid gap-1">
              {fields(field)}
              <textarea name={field} defaultValue={value ?? ""} dir={direction} className={inputClass} rows={4} maxLength={6000} />
            </label>
          ))}
          {!service && (
            <>
              <label className="grid gap-1">{fields("slug")}<input name="slug" dir="ltr" className={inputClass} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} required /></label>
              <label className="grid gap-1">{t("schedule")}
                <select name="bookingMethod" value={method} onChange={(event) => setMethod(event.target.value)} className={inputClass}>
                  <option value="">{t("contact")}</option>
                  {(["appointment", "request", "breeding", "flexible"] as const).map((type) => (
                    <option key={type} value={type}>{t(type)}</option>
                  ))}
                </select>
              </label>
              {!contactOnly && <label className="flex items-center gap-2"><input name="locationRequired" type="checkbox" />{t("requiresLocation")}</label>}
            </>
          )}
          {!contactOnly && (
            <>
              <label className="grid gap-1">{fields("amount")}<input name="price" type="number" defaultValue={service?.base_price ?? ""} className={inputClass} min="0" max="9999999999.99" step="0.01" /></label>
              <label className="grid gap-1">{fields("currency")}<input name="currency" defaultValue={service?.currency ?? ""} className={inputClass} dir="ltr" pattern="[A-Za-z]{3}" maxLength={3} /></label>
              <label className="grid gap-1">{t("priceUnit")}
                <select name="priceUnit" defaultValue={service?.price_unit ?? ""} className={inputClass}>
                  <option value="">{t("flatPrice")}</option>
                  <option value="session">{t("session")}</option>
                  <option value="month">{t("month")}</option>
                </select>
              </label>
              {service && <label className="flex items-center gap-2"><input name="bookable" type="checkbox" defaultChecked={service?.bookable} />{t("bookable")}</label>}
            </>
          )}
          {service && <label className="flex items-center gap-2 sm:col-span-2"><input name="published" type="checkbox" defaultChecked={service?.published} />{fields("publish")}</label>}
          <button className={buttonClass} disabled={pending}>{pending ? fields("saving") : t("save")}</button>
          {error && <p className="sm:col-span-2" role="alert">{t("saveError")}</p>}
        </form>
      )}
    </div>
  );
}
