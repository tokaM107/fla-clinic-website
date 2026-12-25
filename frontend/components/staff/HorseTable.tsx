import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Horse } from "./Horse";
import { useHorseLabels } from "./useHorseLabels";
import styles from "./HorseTable.module.css";

type HorseTableProps = {
  horses: Horse[];
};

export default function HorseTable({ horses }: HorseTableProps) {
  const t = useTranslations("StaffHorses");
  const getLabels = useHorseLabels();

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
        {horses.map((horse) => {
          const labels = getLabels(horse);
          return (
            <tr key={horse.id} role="row">
              <th scope="row" role="rowheader">
                <Link href={`/staff/horses/${horse.id}`} className={styles.recordLink}>
                  <bdi>{labels.name}</bdi>
                </Link>
              </th>
              <td role="cell" data-label={t("type")}>
                {labels.type}
              </td>
              <td role="cell" data-label={t("breed")}>
                {labels.breed}
              </td>
              <td role="cell" data-label={t("color")}>
                {labels.color}
              </td>
              <td role="cell" data-label={t("ownership")}>
                {t(horse.ownership)}
              </td>
              <td role="cell" data-label={t("publication")}>
                <span
                  className={horse.published ? styles.published : styles.private}
                >
                  {labels.publication}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
