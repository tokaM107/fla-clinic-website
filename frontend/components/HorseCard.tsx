import { Link } from "@/i18n/navigation";
import type { DemoHorse } from "@/lib/demo-horses";

export default function HorseCard({
  horse,
  locale,
  label,
}: {
  horse: DemoHorse;
  locale: "ar" | "en";
  label: string;
}) {
  return (
    <article className="horse-card">
      <Link
        href={`/horses/${horse.slug}`}
        className="horse-card__visual"
        aria-label={`${label}: ${horse.name[locale]}`}
      >
        <span className="horse-card__mark" aria-hidden="true">
          FLA
        </span>
        <span className="horse-card__type">{label}</span>
      </Link>
      <div className="horse-card__body">
        <div className="horse-card__title-row">
          <h3>{horse.name[locale]}</h3>
          <span>{horse.birthYear}</span>
        </div>
        <p>
          {horse.breed[locale]} <span aria-hidden="true">·</span>{" "}
          {horse.color[locale]}
        </p>
        <Link className="text-link" href={`/horses/${horse.slug}`}>
          {locale === "ar" ? "عرض الملف" : "View profile"}
          <span aria-hidden="true">{locale === "ar" ? " ←" : " →"}</span>
        </Link>
      </div>
    </article>
  );
}
