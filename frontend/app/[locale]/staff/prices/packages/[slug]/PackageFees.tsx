"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

type Fee = { key: string; amount: string; currency: string };

export interface PackageFeeData {
  horses: { id: string; name_ar: string | null; name_en: string | null }[];
  horseFees: Fee[];
  transportFees: Fee[];
}

const inputClass = "w-full rounded border border-input-line bg-surface p-2";

export default function PackageFees({ slug, data, transport }: {
  slug: string; data: PackageFeeData; transport: boolean;
}) {
  const t = useTranslations("PackageFees");
  const fields = useTranslations("Packages");
  const locale = useLocale();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [kind, setKind] = useState<"horse" | "transport">("horse");
  const [key, setKey] = useState("");
  const fees = kind === "horse" ? data.horseFees : data.transportFees;
  const existing = fees.find((fee) => fee.key === key);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError(false);
    try {
      const response = await fetch(`/api/staff/packages/${encodeURIComponent(slug)}/fees`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, key, kind }),
      });
      if (!response.ok) throw new Error("Fee update failed");
      setKey("");
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <details className="rounded-xl border border-line bg-surface p-4">
      <summary className="cursor-pointer font-semibold">{t("title")}</summary>
      <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={save}>
        <label className="grid gap-1">{t("type")}
          <select value={kind} onChange={(event) => {
            setKind(event.target.value === "transport" ? "transport" : "horse");
            setKey("");
          }} className={inputClass}>
            <option value="horse">{t("horse")}</option>
            {transport && <option value="transport">{t("transport")}</option>}
          </select>
        </label>
        {kind === "horse" ? (
          <label className="grid gap-1">{t("horse")}
            <select value={key} onChange={(event) => setKey(event.target.value)} className={inputClass} required>
              <option value="">{t("select")}</option>
              {data.horses.map((horse) => (
                <option key={horse.id} value={horse.id}>
                  {(locale === "ar" ? horse.name_ar || horse.name_en : horse.name_en || horse.name_ar)} · #{horse.id}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="grid gap-1">{t("region")}
            <input list="saved-package-regions" dir="ltr" value={key}
              onChange={(event) => setKey(event.target.value)} className={inputClass}
              pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={60} required />
            <datalist id="saved-package-regions">{fees.map((fee) => <option key={fee.key} value={fee.key} />)}</datalist>
          </label>
        )}
        <label className="grid gap-1">{fields("amount")}
          <input key={`${kind}-${existing?.key ?? ""}-amount`} name="amount" type="number"
            defaultValue={existing?.amount} min="0" max="9999999999.99" step="0.01" required className={inputClass} />
        </label>
        <label className="grid gap-1">{fields("currency")}
          <input key={`${kind}-${existing?.key ?? ""}-currency`} name="currency" dir="ltr"
            defaultValue={existing?.currency} pattern="[A-Za-z]{3}" maxLength={3} required className={inputClass} />
        </label>
        <button disabled={pending} className="w-fit rounded bg-primary px-4 py-2 text-on-primary">{t("save")}</button>
        {error && <p role="alert">{t("error")}</p>}
      </form>
    </details>
  );
}
