"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { StaffBooking } from "../booking-data";

const inputClass = "rounded border border-input-line bg-surface p-2";
const buttonClass = "rounded bg-primary px-4 py-2 text-on-primary disabled:opacity-50";

export default function BookingActions({ booking }: { booking: StaffBooking }) {
  const t = useTranslations("BookingActions");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  const reviewable = booking.status === "requested" && !booking.reviewed_at && booking.booked_total === null
    && !booking.payment_status && ["package_request", "breeding", "request", "flexible"].includes(booking.booking_method);
  const canRecordReferences = ["requested", "confirmed"].includes(booking.status)
    && booking.booked_total !== null && booking.payment_status !== null;

  async function save(event: FormEvent<HTMLFormElement>, kind: "review" | "references") {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const decision = submitter?.getAttribute("value");
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (decision === "reject" && !window.confirm(t("confirmReject"))) return;
    setPending(true);
    setError(false);
    try {
      const response = await fetch(`/api/staff/bookings/${booking.id}/${kind}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(kind === "review" ? { ...fields, decision } : fields),
      });
      if (!response.ok) {
        setError(true);
        return;
      }
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {reviewable && (
        <form className="mt-4 grid max-w-xl gap-3 rounded-xl border border-line bg-surface p-4" onSubmit={(event) => save(event, "review")}>
          <h2 className="text-xl font-bold">{t("review")}</h2>
          <label className="grid gap-1">{t("amount")}<input name="amount" required type="number" min="0" max="9999999999.99" step="0.01" className={inputClass} /></label>
          <label className="grid gap-1">{t("currency")}<input name="currency" required pattern="[A-Za-z]{3}" maxLength={3} dir="ltr" className={inputClass} /></label>
          <div className="flex flex-wrap gap-3">
            <button value="approve" className={buttonClass} disabled={pending}>{t("approve")}</button>
            <button value="reject" formNoValidate className="rounded border border-input-line px-4 py-2" disabled={pending}>{t("reject")}</button>
          </div>
        </form>
      )}
      {canRecordReferences && (
        <form className="mt-4 grid max-w-xl gap-3 rounded-xl border border-line bg-surface p-4" onSubmit={(event) => save(event, "references")}>
          <label className="grid gap-1">{t("payment")}<input name="paymentReference" defaultValue={booking.payment_reference ?? ""} maxLength={160} className={inputClass} /></label>
          <label className="grid gap-1">{t("invoice")}<input name="invoiceReference" defaultValue={booking.invoice_reference ?? ""} maxLength={160} className={inputClass} /></label>
          <button className={`w-fit ${buttonClass}`} disabled={pending}>{t("save")}</button>
        </form>
      )}
      {error && <p role="alert" className="mt-3">{t("error")}</p>}
    </>
  );
}
