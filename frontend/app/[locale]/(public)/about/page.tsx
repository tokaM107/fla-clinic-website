import { getTranslations } from "next-intl/server";

export default async function AboutPage() {
  const t = await getTranslations("about");
  return (
    <main>
      <section className="page-banner page-shell">
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1>{t("title")}</h1>
        <p>{t("intro")}</p>
      </section>
      <section className="section page-shell about-grid">
        <div className="about-panel">
          <span className="about-panel__number">01</span>
          <h2>{t("missionTitle")}</h2>
          <p>{t("mission")}</p>
        </div>
        <div className="about-panel about-panel--dark">
          <span className="about-panel__number">02</span>
          <h2>{t("approachTitle")}</h2>
          <p>{t("approach")}</p>
        </div>
      </section>
      <p className="page-shell content-note">{t("prototype")}</p>
    </main>
  );
}
