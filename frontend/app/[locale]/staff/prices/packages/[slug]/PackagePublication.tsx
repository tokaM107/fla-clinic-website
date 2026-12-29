"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

export default function PackagePublication({ slug, published }: { slug: string; published: boolean }) {
  const t = useTranslations("Packages");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function changePublication() {
    setPending(true);
    setError(false);
    try {
      const response = await fetch(`/api/staff/packages/${encodeURIComponent(slug)}/publication`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !published }),
      });
      if (!response.ok) throw new Error("Publication update failed");
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-2">
      <button type="button" onClick={changePublication} disabled={pending} className="w-fit rounded bg-primary px-4 py-2 text-on-primary disabled:opacity-50">
        {t(pending ? "saving" : published ? "unpublishPackage" : "publishPackage")}
      </button>
      {error && <p role="alert">{t("saveError")}</p>}
    </div>
  );
}
