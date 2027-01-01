import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { demoHorses } from "@/lib/demo-horses";
import { Link } from "@/i18n/navigation";

export function generateStaticParams() {
  return demoHorses.map((horse) => ({ slug: horse.slug }));
}

export default async function HorseProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const [{ locale: routeLocale, slug }, t] = await Promise.all([
    params,
    getTranslations("profile"),
  ]);
  const locale = routeLocale === "ar" ? "ar" : "en";
  const horse = demoHorses.find((item) => item.slug === slug);
  if (!horse) return notFound();
  const title = (value: { en: string; ar: string }) => value[locale];
  const offspring = horse.offspring ?? [];

  return (
    <main className="page-shell">
      <p className="breadcrumb">
        <Link href="/horses">{t("catalogue")}</Link> / {horse.name[locale]}
      </p>
      <section className="profile-hero">
        <div className="profile-hero__visual">
          <span>FLA</span>
          <small>{t("sampleVisual")}</small>
        </div>
        <div className="profile-hero__copy">
          <p className="eyebrow">{t(horse.type)}</p>
          <h1>{horse.name[locale]}</h1>
          <p className="profile-hero__intro">{t("profileIntro")}</p>
          <dl className="facts-grid">
            <div>
              <dt>{t("breed")}</dt>
              <dd>{title(horse.breed)}</dd>
            </div>
            <div>
              <dt>{t("color")}</dt>
              <dd>{title(horse.color)}</dd>
            </div>
            <div>
              <dt>{t("birthYear")}</dt>
              <dd>{horse.birthYear}</dd>
            </div>
            {horse.status && (
              <div>
                <dt>{t("status")}</dt>
                <dd>{title(horse.status)}</dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      <section className="profile-section">
        <h2>{t("pedigree")}</h2>
        <div className="pedigree-grid">
          <div>
            <span>{t("sire")}</span>
            <strong>{horse.sire ?? t("notProvided")}</strong>
          </div>
          <div>
            <span>{t("dam")}</span>
            <strong>{horse.dam ?? t("notProvided")}</strong>
          </div>
        </div>
        <p className="content-note">{t("pedigreeNote")}</p>
      </section>

      {horse.achievements.length > 0 && (
        <section className="profile-section">
          <h2>{t("achievements")}</h2>
          <ul className="achievement-list">
            {horse.achievements.map((achievement) => (
              <li key={`${achievement.year}-${achievement.title.en}`}>
                <span>{achievement.year}</span>
                <div>
                  <strong>{title(achievement.title)}</strong>
                  {achievement.organizer && (
                    <small>{title(achievement.organizer)}</small>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {offspring.length > 0 && (
        <section className="profile-section">
          <h2>{t("offspring")}</h2>
          <ul className="offspring-list">
            {offspring.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      <p className="content-note">{t("prototype")}</p>
    </main>
  );
}
