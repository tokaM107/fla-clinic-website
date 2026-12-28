import { useLocale } from "next-intl";
import type { Horse } from "./Horse";

export function horseName(horse: Pick<Horse, "name_ar" | "name_en">, locale: string) {
  const primary = locale === "ar" ? horse.name_ar : horse.name_en;
  const fallback = locale === "ar" ? horse.name_en : horse.name_ar;
  return primary?.trim() || fallback?.trim() || "—";
}

export function useHorseLabels() {
  const locale = useLocale() === "ar" ? "ar" : "en";

  return (horse: Horse) => {
    const labels = horse.labels?.[locale] ?? horse.labels?.[locale === "ar" ? "en" : "ar"];
    return {
      name: horseName(horse, locale),
      type: labels?.type || horse.horse_type,
      breed: labels?.breed || horse.breed || "—",
      color: labels?.color || horse.color || "—",
      ownership: labels?.ownership || horse.ownership,
      publication: labels?.publication || "—",
    };
  };
}
