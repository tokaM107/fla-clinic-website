import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PedigreeEntry } from "./Horse";
import { horseName } from "./useHorseLabels";

export default function HorsePedigree({ pedigree }: { pedigree: PedigreeEntry[] }) {
  const t = useTranslations("StaffHorses");
  const locale = useLocale();
  const entries = new Map(pedigree.map((entry) => [entry.branch, entry]));

  function renderParent(branch: string, label: "sire" | "dam") {
    const entry = entries.get(branch);
    if (!entry) return null;

    const hasParents = entries.has(branch + "s") || entries.has(branch + "d");
    return (
      <li className="min-w-0 rounded-lg border border-line bg-surface p-3 [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-sm text-foreground">{t(label)}</span>
          <Link href={`/staff/horses/${entry.id}`} className="font-semibold underline underline-offset-3">
            <bdi>{horseName(entry, locale)}</bdi>
          </Link>
        </div>
        {hasParents && (
          <ul className="mt-2 grid gap-2 border-s border-line ps-2">
            {renderParent(branch + "s", "sire")}
            {renderParent(branch + "d", "dam")}
          </ul>
        )}
      </li>
    );
  }

  return (
    <section className="mt-6 max-w-[900px] rounded-xl border border-line bg-subtle p-5 text-accent">
      <h2 className="mb-3 text-lg font-semibold">{t("pedigree")}</h2>
      {entries.size ? (
        <ul className="grid items-start gap-3 lg:grid-cols-2">
          {renderParent("s", "sire")}
          {renderParent("d", "dam")}
        </ul>
      ) : <p>{t("noPedigree")}</p>}
    </section>
  );
}
