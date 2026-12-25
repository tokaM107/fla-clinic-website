import { useLocale, useTranslations } from "next-intl";
import type { Horse } from "./Horse";
import styles from "./HorseTable.module.css";

type HorseTableProps = {
  horses: Horse[];
};

export default function HorseTable({ horses }: HorseTableProps) {
  const t = useTranslations("StaffHorses");
  const arabic = useLocale() === "ar";

  function horseName(horse: Horse) {
    const primary = arabic ? horse.name_ar : horse.name_en;
    const fallback = arabic ? horse.name_en : horse.name_ar;
    return primary?.trim() || fallback?.trim() || "—";
  }

  function typeLabel(type: string) {
    if (type === "stallion" || type === "mare") return t(type);
    return type;
  }

  function breedLabel(breed: string | null) {
    return breed === "Arabian" ? t("arabian") : breed || "—";
  }

  function colorLabel(color: string | null) {
    switch (color) {
      case "Grey":
        return t("grey");
      case "Bay":
        return t("bay");
      case "Black":
        return t("black");
      case "Chestnut":
        return t("chestnut");
      default:
        return color || "—";
    }
  }

  return (
    <table className={styles.table} aria-label={t("list")} role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">
            {t("name")}
          </th>
          <th scope="col" role="columnheader">
            {t("type")}
          </th>
          <th scope="col" role="columnheader">
            {t("breed")}
          </th>
          <th scope="col" role="columnheader">
            {t("color")}
          </th>
          <th scope="col" role="columnheader">
            {t("ownership")}
          </th>
          <th scope="col" role="columnheader">
            {t("publication")}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {horses.map((horse) => (
          <tr key={horse.id} role="row">
            <th scope="row" role="rowheader">
              <bdi>{horseName(horse)}</bdi>
            </th>
            <td role="cell" data-label={t("type")}>
              {typeLabel(horse.horse_type)}
            </td>
            <td role="cell" data-label={t("breed")}>
              {breedLabel(horse.breed)}
            </td>
            <td role="cell" data-label={t("color")}>
              {colorLabel(horse.color)}
            </td>
            <td role="cell" data-label={t("ownership")}>
              {t(horse.ownership)}
            </td>
            <td role="cell" data-label={t("publication")}>
              <span
                className={horse.published ? styles.published : styles.private}
              >
                {t(horse.published ? "published" : "unpublished")}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
