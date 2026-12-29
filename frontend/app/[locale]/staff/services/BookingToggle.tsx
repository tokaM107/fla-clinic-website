"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export default function BookingToggle({ slug, bookable }: { slug: string; bookable: boolean }) {
  const t = useTranslations("StaffServices");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function toggle() {
    setPending(true);
    setError(false);
    try {
      const response = await fetch(`/api/staff/services/${encodeURIComponent(slug)}/booking`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookable: !bookable }),
      });
      if (!response.ok) throw new Error("Could not update booking availability.");
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button type="button" disabled={pending} onClick={toggle} className="rounded-full border border-input-line px-3 py-1.5 text-sm">
        {t(bookable ? "pauseBooking" : "enableBooking")}
      </button>
      {error && <p role="alert" className="mt-2 text-sm">{t("saveError")}</p>}
    </div>
  );
}
