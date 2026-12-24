"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

export default function StaffSignIn() {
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
    <form onSubmit={handleSubmit} className="grid max-w-sm gap-4">
      <p>{t("signIn")}</p>
      <label className="grid gap-1">
        {t("email")}
        <input
          className="rounded border p-2"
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
          className="rounded border p-2"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-[#173d32] p-3 text-white"
      >
        {pending ? t("signingIn") : t("submit")}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
