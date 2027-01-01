"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function ApproveBookingButton({ bookingId }: { bookingId: string }) {
  const t = useTranslations("StaffBookings");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function approve() {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/staff/bookings/${bookingId}/approve`, {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error(t("approvalError"));
      window.location.reload();
    } catch {
      setError(t("approvalError"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="my-5 grid gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => void approve()}
        className="w-fit rounded bg-primary px-4 py-2 font-semibold text-on-primary disabled:opacity-60"
      >
        {pending ? t("approving") : t("approve")}
      </button>
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </div>
  );
}
