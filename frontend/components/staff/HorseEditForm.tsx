"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { mareAvailabilityOptions, mareRoleOptions, parentFields, type HorseDetail } from "./Horse";
import { horseName } from "./useHorseLabels";

type SaveResult =
  | "saved" | "nameRequired" | "accessError" | "saveError"
  | "colorRequired" | "colorConflict" | "breedRequired" | "breedConflict"
  | "invalidSire" | "invalidDam" | "pedigreeCycle" | "invalidMareFields";

type Props = {
  horse: HorseDetail;
  saveHorse: (data: FormData) => Promise<SaveResult>;
};

const fields = [
  { name: "name_ar", label: "arabicName", dir: "rtl" },
  { name: "name_en", label: "englishName", dir: "ltr" },
] as const;
const catalogueFields = [
  { field: "breed", empty: "noBreed", other: "otherBreed", nameAr: "breedNameAr", nameEn: "breedNameEn" },
  { field: "color", empty: "noColor", other: "otherColor", nameAr: "colorNameAr", nameEn: "colorNameEn" },
] as const;
const inputClass = "w-full rounded border border-input-line bg-surface p-2";
const subscribe = () => () => {};

export default function HorseEditForm({ horse, saveHorse }: Props) {
  const t = useTranslations("StaffHorses");
  const locale = useLocale();
  const arabic = locale === "ar";
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [selections, setSelections] = useState<Partial<Record<"breed" | "color", string>>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const data = new FormData(event.currentTarget);
    setSaving(true);
    setResult(null);

    try {
      const outcome = await saveHorse(data);
      setResult(outcome);
      if (outcome === "saved") {
        setSelections({});
        router.refresh();
      }
    } catch {
      setResult("saveError");
    } finally {
      setSaving(false);
    }
  }

  return (
    <details className="mt-6 rounded-xl border border-line bg-surface p-5 text-accent">
      <summary className="cursor-pointer font-semibold">
        {t("editHorse")}
      </summary>

      <form method="post" onSubmit={handleSubmit} className="mt-4">
        <fieldset disabled={!ready || saving} className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ name, label, dir }) => (
            <label key={name} className="grid gap-1">
              {t(label)}
              <input
                name={name}
                dir={dir}
                defaultValue={horse[name] ?? ""}
                className={inputClass}
              />
            </label>
          ))}
          {catalogueFields.map(({ field, empty, other, nameAr, nameEn }) => {
            const options = horse[`${field}_options`] ?? [];
            const current = horse[field];
            const legacyValue = current && !options.some(({ code }) => code === current);
            const selection = selections[field] ?? (current ? `code:${current}` : "");

            return (
              <div key={field} className="grid content-start gap-3">
                <label className="grid gap-1">
                  {t(field)}
                  <select
                    name={`${field}Selection`}
                    value={selection}
                    onChange={({ target }) =>
                      setSelections({ ...selections, [field]: target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">{t(empty)}</option>
                    {legacyValue && <option value={`code:${current}`}>{current}</option>}
                    {options.map(({ code, label_ar, label_en }) => (
                      <option key={code} value={`code:${code}`}>{arabic ? label_ar : label_en}</option>
                    ))}
                    <option value="other">{t(other)}</option>
                  </select>
                </label>
                {selection === "other" && (
                  <div className="grid gap-3 rounded-lg border border-line p-4">
                    <label className="grid gap-1">
                      {t(nameAr)}
                      <input required name={`${field}NameAr`} dir="rtl" className={inputClass} />
                    </label>
                    <label className="grid gap-1">
                      {t(nameEn)}
                      <input required name={`${field}NameEn`} dir="ltr" className={inputClass} />
                    </label>
                  </div>
                )}
              </div>
            );
          })}

          <fieldset className="grid gap-3 rounded-lg border border-line p-4 sm:col-span-2 sm:grid-cols-2">
            <legend className="px-2 font-semibold">{t("pedigree")}</legend>
            {parentFields.map(({ name, label, type }) => {
              const options = (horse.parent_options ?? []).filter((parent) => parent.horse_type === type);
              const current = horse[name];
              return (
                <label className="grid gap-1" key={name}>
                  {t(label)}
                  <select name={name} className={inputClass} defaultValue={current ?? ""}>
                    <option value="">{t("unknown")}</option>
                    {current && !options.some((parent) => parent.id === current) && (
                      <option value={current}>{t("existingParent", { id: current })}</option>
                    )}
                    {options.map((parent) => {
                      const color = arabic ? parent.color_ar : parent.color_en;
                      return (
                        <option key={parent.id} value={parent.id}>
                          {`${horseName(parent, locale)} — ${color || t("noColor")} · #${parent.id}`}
                        </option>
                      );
                    })}
                  </select>
                </label>
              );
            })}
          </fieldset>

          {horse.horse_type === "mare" && (
            <fieldset className="grid gap-3 rounded-lg border border-line p-4 sm:col-span-2 sm:grid-cols-2">
              <legend className="px-2 font-semibold">{t("mareDetails")}</legend>
              <label className="grid gap-1">
                {t("embryoProgram")}
                <select name="embryo_transfer_program" className={inputClass} defaultValue={String(horse.embryo_transfer_program ?? "")}>
                  <option value="">{t("unknown")}</option>
                  <option value="true">{t("yes")}</option>
                  <option value="false">{t("no")}</option>
                </select>
              </label>
              <label className="grid gap-1">
                {t("embryoRole")}
                <select name="embryo_transfer_role" className={inputClass} defaultValue={horse.embryo_transfer_role ?? ""}>
                  <option value="">{t("unknown")}</option>
                  {mareRoleOptions.map((option) => <option key={option} value={option}>{t(option)}</option>)}
                </select>
              </label>
              <label className="grid gap-1">
                {t("mareAvailability")}
                <select name="mare_availability" className={inputClass} defaultValue={horse.mare_availability ?? ""}>
                  <option value="">{t("unknown")}</option>
                  {mareAvailabilityOptions.map((option) => <option key={option} value={option}>{t(option)}</option>)}
                </select>
              </label>
              <label className="grid gap-1 sm:col-span-2">
                {t("productionRecord")}
                <textarea name="production_record" dir="auto" rows={3} className={inputClass} defaultValue={horse.production_record ?? ""} />
              </label>
            </fieldset>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-md bg-primary px-4 py-2 text-on-primary disabled:opacity-60"
            >
              {t(saving ? "saving" : "save")}
            </button>
          </div>
        </fieldset>

        {result && (
          <p className="mt-3" role={result === "saved" ? "status" : "alert"}>
            {t(result)}
          </p>
        )}
      </form>
    </details>
  );
}
