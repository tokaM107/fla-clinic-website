import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { HorseDetail } from "./Horse";
import { useHorseLabels } from "./useHorseLabels";
import styles from "./HorseProfile.module.css";
import tableStyles from "./HorseTable.module.css";

export default function HorseProfile({ horse }: { horse: HorseDetail }) {
  const t = useTranslations("StaffHorses");
  const getLabels = useHorseLabels();
  const labels = getLabels(horse);

  return (
    <>
      <h1 className={styles.title}>
        <bdi>{labels.name}</bdi>
      </h1>
      <dl className={styles.details}>
        <div>
          <dt>{t("owner")}</dt>
          <dd>
            {horse.ownership === "clinic" ? (
              t("clinic")
            ) : horse.owner_id ? (
              <Link
                href={`/staff/customers/${horse.owner_id}`}
                className={tableStyles.recordLink}
              >
                <bdi>{horse.owner_name?.trim() || t("customer")}</bdi>
              </Link>
            ) : (
              t("customer")
            )}
          </dd>
        </div>
        <div>
          <dt>{t("publication")}</dt>
          <dd>
            <span className={horse.published ? tableStyles.published : tableStyles.private}>
              {labels.publication}
            </span>
          </dd>
        </div>
        <div>
          <dt>{t("type")}</dt>
          <dd>{labels.type}</dd>
        </div>
        <div>
          <dt>{t("breed")}</dt>
          <dd>{labels.breed}</dd>
        </div>
        <div>
          <dt>{t("color")}</dt>
          <dd>{labels.color}</dd>
        </div>
      </dl>
    </>
  );
}
