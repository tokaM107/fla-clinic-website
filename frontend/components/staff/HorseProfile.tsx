import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { HorseDetail } from "./Horse";
import { useHorseLabels } from "./useHorseLabels";
import styles from "./HorseProfile.module.css";
import tableStyles from "./HorseTable.module.css";

export default function HorseProfile({ horse }: { horse: HorseDetail }) {
  const t = useTranslations("StaffHorses");
  const getLabels = useHorseLabels();
  const labels = getLabels(horse);
  const locale = useLocale();
  const secondaryLocale = locale === "ar" ? "en" : "ar";
  const secondaryName = horse[`name_${secondaryLocale}`]?.trim();

  return (
    <>
      <div className={styles.heading}>
        <h1 className={styles.title}>
          <bdi>{labels.name}</bdi>
        </h1>
        {secondaryName && secondaryName !== labels.name && (
          <p className={styles.secondaryName}>
            <bdi lang={secondaryLocale} dir={secondaryLocale === "ar" ? "rtl" : "ltr"}>
              {secondaryName}
            </bdi>
          </p>
        )}
      </div>
      <dl className={styles.details}>
        <div>
          <dt>{t("owner")}</dt>
          <dd>
            {horse.owner_id ? (
              <Link
                href={`/staff/customers/${horse.owner_id}`}
                className={tableStyles.recordLink}
              >
                <bdi>{horse.owner_name?.trim() || labels.ownership}</bdi>
              </Link>
            ) : (
              labels.ownership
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
        {horse.horse_type === "mare" && (
          <>
            {horse.embryo_transfer_program != null && (
              <div>
                <dt>{t("embryoProgram")}</dt>
                <dd>{t(horse.embryo_transfer_program ? "yes" : "no")}</dd>
              </div>
            )}
            {horse.embryo_transfer_role && (
              <div>
                <dt>{t("embryoRole")}</dt>
                <dd>{t(horse.embryo_transfer_role)}</dd>
              </div>
            )}
            {horse.mare_availability && (
              <div>
                <dt>{t("mareAvailability")}</dt>
                <dd>{t(horse.mare_availability)}</dd>
              </div>
            )}
            {horse.production_record && (
              <div className={styles.production}>
                <dt>{t("productionRecord")}</dt>
                <dd dir="auto" className="whitespace-pre-wrap">{horse.production_record}</dd>
              </div>
            )}
          </>
        )}
      </dl>
    </>
  );
}
