"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

export interface BookingOptions {
  horses: { id: string; name_ar: string | null; name_en: string | null; horse_type: string }[];
}

interface Quote {
  lines: { kind: "package" | "horse" | "transport"; horseId?: string; amount: string; currency: string }[];
  estimate: { amount: string; currency: string } | null;
}

interface BookingFormProps {
  options: BookingOptions;
  packageId: string;
  slug: string;
  transportRegions: string[];
  transportMode: "none" | "optional" | "required";
}

const inputClass = "rounded border border-input-line bg-surface p-2";

export default function BookingForm({ options, packageId, slug, transportMode, transportRegions }: BookingFormProps) {
  const t = useTranslations("Packages");
  const locale = useLocale();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [transport, setTransport] = useState(transportMode === "required");
  const mares = options.horses.filter((horse) => horse.horse_type === "mare");
  const stallions = options.horses.filter((horse) => horse.horse_type === "stallion");

  function name(horse: BookingOptions["horses"][number]) {
    return (locale === "ar" ? horse.name_ar ?? horse.name_en : horse.name_en ?? horse.name_ar) ?? `#${horse.id}`;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isQuote = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "quote";
    const form = new FormData(event.currentTarget);
    const mare = form.get("mare");
    const stallion = form.get("stallion");
    const region = form.get("region");
    const horses = [
      { horseId: mare, role: "mare" },
      ...(stallion ? [{ horseId: stallion, role: "stallion" }] : []),
    ];
    const payload = isQuote
      ? { horseIds: horses.map(({ horseId }) => horseId), ...(transport && { transport: region ? { regionCode: region } : {} }) }
      : {
          packageId, horses, schedule: { kind: "request" },
          details: { requestText: form.get("requestDetails") },
          ...(transport && { location: { address: form.get("location"), ...(region && { regionId: region }) } }),
        };

    setPending(true);
    setError(false);
    if (isQuote) setQuote(null);
    try {
      const response = await fetch(isQuote ? `/api/packages/${encodeURIComponent(slug)}/quote` : "/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Request failed");
      if (isQuote) {
        setQuote(await response.json());
      } else {
        const booking: { id: string } = await response.json();
        setBookingId(booking.id);
      }
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  function formatMoney({ amount, currency }: { amount: string; currency: string }) {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(Number(amount));
  }

  if (bookingId) return <p role="status">{t("bookingReceived", { id: bookingId })}</p>;

  return (
    <form onSubmit={submit} onChange={() => setQuote(null)} className="grid gap-4">
      <p>{t("reviewBeforePayment")}</p>
      {!mares.length && <p>{t("noMares")}</p>}
      <fieldset disabled={pending || !mares.length} className="grid gap-4">
        <label className="grid gap-1">
          {t("mare")}
          <select name="mare" className={inputClass} defaultValue="" required>
            <option value="">{t("chooseMare")}</option>
            {mares.map((horse) => <option key={horse.id} value={horse.id}>{name(horse)}</option>)}
          </select>
        </label>
        {stallions.length > 0 && (
          <label className="grid gap-1">
            {t("optionalStallion")}
            <select name="stallion" className={inputClass} defaultValue="">
              <option value="">{t("noStallionSelected")}</option>
              {stallions.map((horse) => <option key={horse.id} value={horse.id}>{name(horse)}</option>)}
            </select>
          </label>
        )}
        <label className="grid gap-1">
          {t("breedingDetails")}
          <textarea className={inputClass} name="requestDetails" required maxLength={1000} />
        </label>
        {transportMode === "optional" && (
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={transport} onChange={(event) => setTransport(event.target.checked)} />
            {t("transportRequested")}
          </label>
        )}
        {transport && transportRegions.length > 0 && (
          <label className="grid gap-1">
            {t("transportRegion")}
            <select name="region" defaultValue="" className={inputClass}>
              <option value="">{t("transportRegionUnknown")}</option>
              {transportRegions.map((code) => <option key={code} value={code}>{code}</option>)}
            </select>
          </label>
        )}
        {transport && (
          <label className="grid gap-1">{t("location")}<input className={inputClass} name="location" required maxLength={500} /></label>
        )}
        <div className="flex flex-wrap gap-3">
          <button value="submit" className="rounded bg-primary px-4 py-2 font-semibold text-on-primary">
            {t(pending ? "sending" : "submitBooking")}
          </button>
          <button value="quote" className="rounded border border-input-line px-4 py-2">{t("viewEstimate")}</button>
        </div>
      </fieldset>
      {quote && (
        <div role="status" className="grid gap-2 rounded border border-line p-3">
          <p className="font-semibold">{t("estimateTitle")}</p>
          {quote.lines.map((line) => (
            <p key={`${line.kind}-${line.horseId ?? ""}`}>
              {t(line.kind === "horse" ? "horseFee" : line.kind === "transport" ? "transportFee" : "amount")} · {formatMoney(line)}
            </p>
          ))}
          {quote.estimate && <p>{t("estimateTitle")} · {formatMoney(quote.estimate)}</p>}
          <p>{t("reviewBeforePayment")}</p>
        </div>
      )}
      {error && <p role="alert">{t("bookingError")}</p>}
    </form>
  );
}
