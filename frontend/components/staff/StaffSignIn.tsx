"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useTranslations } from "next-intl";

// Keep native submission disabled until React has attached the submit handler.
const subscribe = () => () => {};

export default function StaffSignIn({ customer = false }: { customer?: boolean }) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const t = useTranslations("StaffAccess");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setPending(true);

    try {
      const response = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      if (response.ok) {
        window.location.reload();
        return;
      }

      setError(response.status === 401 ? t("invalidLogin") : t("loginError"));
    } catch {
      setError(t("loginError"));
    }

    setPending(false);
  }

  return (
    <form method="post" onSubmit={handleSubmit} className="grid max-w-sm gap-4">
      <p>{customer ? t("customerSignIn") : t("signIn")}</p>
      <label className="grid gap-1">
        {t("email")}
        <input
          className="rounded border border-input-line bg-surface p-2"
          name="email"
          type="email"
          autoComplete="username"
          dir="ltr"
          required
        />
      </label>
      <label className="grid gap-1">
        {t("password")}
        <input
          className="rounded border border-input-line bg-surface p-2"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <button
        type="submit"
        disabled={!ready || pending}
        className="rounded bg-primary p-3 text-on-primary"
      >
        {pending ? t("signingIn") : t("submit")}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
