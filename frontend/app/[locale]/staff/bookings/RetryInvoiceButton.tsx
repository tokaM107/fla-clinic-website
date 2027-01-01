"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";

export default function RetryInvoiceButton({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const t = useTranslations("StaffBookings");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function retry() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/staff/bookings/${bookingId}/invoice/retry`, {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error(t("invoiceRetryError"));
      router.refresh();
    } catch {
      setError(t("invoiceRetryError"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-2">
      <button type="button" disabled={busy} onClick={() => void retry()} className="rounded border border-input-line px-4 py-2 disabled:opacity-60">
        {busy ? t("invoiceRetrying") : t("retryInvoice")}
      </button>
      {error && <span role="alert" className="text-red-700">{error}</span>}
    </div>
  );
}
