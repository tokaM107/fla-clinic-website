import { getTranslations } from "next-intl/server";
import { demoHorses } from "@/lib/demo-horses";
import HorseCard from "@/components/HorseCard";

export default async function HorsesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const [{ locale: routeLocale }, { type }, t] = await Promise.all([
    params,
    searchParams,
    getTranslations("horses"),
  ]);
  const locale = routeLocale === "ar" ? "ar" : "en";
  const selectedType = type === "mare" || type === "stallion" ? type : "all";
  const horses =
    selectedType === "all"
      ? demoHorses
      : demoHorses.filter((horse) => horse.type === selectedType);
  return (
    <main className="page-shell">
      <section className="page-banner page-banner--inline">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
          <p>{t("intro")}</p>
        </div>
        <form className="filter-form" action={`/${locale}/horses`}>
          <label htmlFor="horse-type">{t("filterLabel")}</label>
          <select id="horse-type" name="type" defaultValue={selectedType}>
            <option value="all">{t("all")}</option>
            <option value="stallion">{t("stallions")}</option>
            <option value="mare">{t("mares")}</option>
          </select>
          <button className="button button--green" type="submit">
            {t("apply")}
          </button>
        </form>
      </section>
      <p className="content-note">{t("prototype")}</p>
      <section className="section section--topless">
        <div className="horse-grid">
          {horses.map((horse) => (
            <HorseCard
              key={horse.slug}
              horse={horse}
              locale={locale}
              label={t(horse.type)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
