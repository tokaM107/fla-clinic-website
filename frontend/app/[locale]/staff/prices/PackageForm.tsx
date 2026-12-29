"use client";

import { useId, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import type { Package } from "@/app/[locale]/(public)/packages/package-data";

const inputClass = "w-full rounded border border-input-line bg-surface p-2";
const buttonClass = "w-fit rounded bg-primary px-4 py-2 font-semibold text-on-primary disabled:opacity-50";

const localizedFields = ["description", "features", "conditions", "policy"] as const;

export default function PackageForm({ item }: { item?: Package }) {
  const t = useTranslations("Packages");
  const router = useRouter();
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<"duplicate" | "saveError" | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setPending(true);
    try {
      const endpoint = item ? `/api/staff/packages/${encodeURIComponent(item.slug)}` : "/api/staff/packages";
      const response = await fetch(endpoint, {
        method: item ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form), ...(!item && { published: form.has("published") }), stallionFeeRequired: form.has("stallionFeeRequired") }),
      });
      if (!response.ok) {
        setError(response.status === 409 ? "duplicate" : "saveError");
        return;
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("saveError");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4">
      <button
        type="button"
        className={buttonClass}
        aria-expanded={open}
        aria-controls={formId}
        disabled={pending}
        onClick={() => setOpen(!open)}
      >
        {t(item ? "edit" : "add")}
      </button>
      <div id={formId} hidden={!open}>
        {open && (
          <form onSubmit={submit} className="grid gap-4 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 sm:p-6">
            <label className="grid gap-1">{t("nameAr")}<input name="nameAr" defaultValue={item?.name.ar ?? ""} className={inputClass} dir="rtl" required maxLength={160} /></label>
            <label className="grid gap-1">{t("nameEn")}<input name="nameEn" defaultValue={item?.name.en ?? ""} className={inputClass} dir="ltr" required maxLength={160} /></label>
            {!item && (
              <label className="grid gap-1">{t("slug")}<input name="slug" className={inputClass} dir="ltr" pattern="[a-z0-9]+(-[a-z0-9]+)*" required maxLength={100} /></label>
            )}
            {localizedFields.flatMap((field) => (["ar", "en"] as const).map((locale) => {
              const name = `${field}${locale === "ar" ? "Ar" : "En"}` as const;
              return (
                <label key={name} className="grid gap-1">
                  {t(name)}
                  <textarea name={name} defaultValue={item?.[field][locale] ?? ""} className={inputClass} dir={locale === "ar" ? "rtl" : "ltr"} rows={3} maxLength={2000} />
                </label>
              );
            }))}
            <label className="grid gap-1">{t("amount")}<input name="price" defaultValue={item?.price?.amount ?? ""} className={inputClass} type="number" min="0" max="9999999999.99" step="0.01" /></label>
            <label className="grid gap-1">{t("currency")}<input name="currency" defaultValue={item?.price?.currency ?? ""} className={inputClass} dir="ltr" pattern="[A-Za-z]{3}" maxLength={3} /></label>
            <label className="grid gap-1">
              {t("transportMode")}
              <select name="transportMode" defaultValue={item?.transportMode ?? "none"} className={inputClass}>
                <option value="none">{t("transportNone")}</option>
                <option value="optional">{t("transportOptional")}</option>
                <option value="required">{t("transportRequired")}</option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="stallionFeeRequired" defaultChecked={item?.stallionFeeRequired} />{t("stallionFeeRequired")}
            </label>
            {!item && (
              <label className="flex w-fit items-center gap-2 sm:col-span-2">
                <input type="checkbox" name="published" />
                {t("publish")}
              </label>
            )}
            <button className={buttonClass} disabled={pending}>{t(pending ? "saving" : "save")}</button>
            {error && <p role="alert" className="sm:col-span-2">{t(error)}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
