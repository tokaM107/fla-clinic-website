"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function SwitchAccount({ variant = "switchAccount" }: { variant?: "switchAccount" | "signOut" } ) {
  const t = useTranslations("StaffAccess");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST" });
      if (response.ok || response.status === 401) {
        window.location.reload();
        return;
      }
    } catch {
      // Keep the current page available for a retry.
    }
    setFailed(true);
    setPending(false);
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={signOut}
        className={variant === "signOut" ? "w-fit text-start font-semibold text-[var(--error-text)]" : "mt-4 rounded bg-primary p-3 text-on-primary"}
      >
        {t(pending ? "signingOut" : variant)}
      </button>
      {failed && <p role="alert">{t("signOutError")}</p>}
    </>
  );
}
