"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

type PaymentSummary = {
  booking_id: string;
  booking_status: string;
  service_name_ar: string;
  service_name_en: string;
  payment_status: string | null;
  amount_halalas: string | null;
  currency_code: string;
  requires_staff_payment_review: boolean;
  payment_attempt_id: string | null;
  attempt_status: string | null;
  attempt_failure_code: string | null;
  hold_expires_at: string | null;
  test_mode: boolean;
  invoice_label: string | null;
  invoice_is_test: boolean | null;
  is_tax_invoice: boolean | null;
};

const fakeScenarios = [
  ["success", "simulateSuccess"],
  ["decline", "simulateDecline"],
  ["delayed", "simulateDelayed"],
  ["abandoned", "simulateAbandoned"],
  ["duplicate-webhook", "simulateDuplicate"],
  ["wrong-amount", "simulateWrongAmount"],
  ["wrong-currency", "simulateWrongCurrency"],
] as const;

export default function CheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const locale = useLocale();
  const t = useTranslations("Checkout");
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/account/bookings/${id}/payment`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error(t("loadError"));
      setSummary((await response.json()) as PaymentSummary);
      setError("");
    } catch {
      setError(t("loadError"));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    let active = true;
    async function loadInitialSummary() {
      try {
        const response = await fetch(`/api/account/bookings/${id}/payment`, {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!response.ok) throw new Error(t("loadError"));
        const result = (await response.json()) as PaymentSummary;
        if (active) {
          setSummary(result);
          setError("");
        }
      } catch {
        if (active) setError(t("loadError"));
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitialSummary();
    return () => {
      active = false;
    };
  }, [id, t]);

  async function startPayment() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/bookings/${id}/payments`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey: crypto.randomUUID() }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.message || t("paymentError"));
      }
      const result = (await response.json()) as { paymentAttemptId: string };
      setSummary((current) =>
        current
          ? {
              ...current,
              payment_status: "pending",
              payment_attempt_id: result.paymentAttemptId,
              attempt_status: "pending",
            }
          : current,
      );
      await load();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t("paymentError"));
    } finally {
      setBusy(false);
    }
  }

  async function simulate(scenario: string) {
    if (!summary?.payment_attempt_id) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/payment-attempts/${summary.payment_attempt_id}/fake-outcome`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scenario }),
        },
      );
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.message || t("paymentError"));
      }
      await load();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t("paymentError"));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <main className="mx-auto max-w-2xl px-5 py-12" aria-live="polite">{t("loading")}</main>;
  if (!summary) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-12" dir={locale === "ar" ? "rtl" : "ltr"}>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p role="alert" className="mt-4">{error || t("loadError")}</p>
      </main>
    );
  }

  const amount = summary.amount_halalas
    ? new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "SAR",
      }).format(Number(summary.amount_halalas) / 100)
    : t("priceUnavailable");
  const canStart =
    summary.amount_halalas !== null &&
    Number(summary.amount_halalas) > 0 &&
    summary.payment_status !== "paid" &&
    !summary.requires_staff_payment_review;
  const pending = summary.attempt_status === "pending";
  const failed = ["failed", "abandoned", "verification_failed"].includes(
    summary.attempt_status ?? "",
  );

  return (
    <main className="mx-auto grid max-w-2xl gap-6 px-5 py-12" dir={locale === "ar" ? "rtl" : "ltr"}>
      <header>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="mt-2 text-muted">{t("booking", { id })}</p>
      </header>

      {summary.test_mode && (
        <p className="rounded border border-amber-500 bg-amber-50 p-3 font-semibold text-amber-950" role="status">
          {t("testPayment")}
        </p>
      )}

      <section className="grid gap-3 rounded-lg border border-card-line bg-card p-5" aria-labelledby="checkout-summary">
        <h2 id="checkout-summary" className="text-xl font-semibold">{t("summary")}</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="text-muted">{t("service")}</dt><dd>{locale === "ar" ? summary.service_name_ar : summary.service_name_en}</dd></div>
          <div><dt className="text-muted">{t("amount")}</dt><dd className="font-semibold">{amount}</dd></div>
          <div><dt className="text-muted">{t("bookingStatus")}</dt><dd>{t(`bookingStatuses.${summary.booking_status}` as never)}</dd></div>
          <div><dt className="text-muted">{t("paymentStatus")}</dt><dd>{summary.payment_status ? t(`paymentStatuses.${summary.payment_status}` as never) : t("notStarted")}</dd></div>
        </dl>
      </section>

      {summary.requires_staff_payment_review && (
        <p className="rounded border border-amber-600 p-4" role="alert">{t("staffReview")}</p>
      )}
      {summary.invoice_label && (
        <p className="rounded border border-card-line p-4" role="status">
          {summary.invoice_label}
          {summary.invoice_is_test && !summary.is_tax_invoice ? ` — ${t("notTaxInvoice")}` : ""}
        </p>
      )}
      {summary.payment_status === "paid" && !summary.requires_staff_payment_review && (
        <p className="rounded border border-green-700 p-4" role="status">
          {t("paymentSuccess")}
          {summary.booking_status !== "confirmed" ? ` ${t("awaitingClinic")}` : ""}
        </p>
      )}
      {failed && <p className="rounded border border-red-700 p-4" role="alert">{t("paymentFailed")}</p>}
      {summary.attempt_failure_code === "FAKE_PAYMENT_LOST_AFTER_RESTART" && (
        <p className="rounded border border-amber-700 p-4" role="alert">{t("paymentLostAfterRestart")}</p>
      )}
      {pending && <p className="rounded border border-card-line p-4" role="status">{t("processing")}</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}

      {canStart && !pending && (
        <button type="button" disabled={busy} onClick={() => void startPayment()} className="rounded bg-primary px-5 py-3 font-semibold text-on-primary disabled:opacity-60">
          {busy ? t("starting") : failed ? t("retry") : t("pay")}
        </button>
      )}

      {summary.test_mode && pending && (
        <section className="grid gap-3 rounded-lg border border-card-line p-5" aria-labelledby="fake-outcomes">
          <h2 id="fake-outcomes" className="font-semibold">{t("simulateOutcome")}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {fakeScenarios.map(([scenario, label]) => (
              <button key={scenario} type="button" disabled={busy} onClick={() => void simulate(scenario)} className="rounded border border-input-line px-3 py-2 text-start disabled:opacity-60">
                {t(label)}
              </button>
            ))}
          </div>
          {summary.hold_expires_at && <p className="text-sm text-muted">{t("holdExpires", { value: new Date(summary.hold_expires_at).toLocaleString(locale) })}</p>}
        </section>
      )}
    </main>
  );
}
