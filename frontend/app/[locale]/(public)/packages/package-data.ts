import "server-only";

type LocalizedText = { ar: string | null; en: string | null };

export interface Package {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  conditions: LocalizedText;
  features: LocalizedText;
  policy: LocalizedText;
  bookingMethod: "package_request";
  stallionFeeRequired: boolean;
  transportRegions: string[];
  transportMode: "none" | "optional" | "required";
  price: { amount: string; currency: string } | null;
}

export const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";

export async function getPublishedPackages(): Promise<Package[] | null> {
  try {
    const response = await fetch(`${backendUrl}/api/packages`, { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export async function getPackage(slug: string): Promise<Package | null> {
  const response = await fetch(`${backendUrl}/api/packages/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Could not load package");
  return response.json();
}

export function localText(value: LocalizedText, locale: string) {
  return locale === "ar" ? value.ar || value.en : value.en || value.ar;
}

export function priceText(price: Package["price"], locale: string) {
  if (!price) return null;
  return new Intl.NumberFormat(locale, { style: "currency", currency: price.currency }).format(
    Number(price.amount),
  );
}

export function packageFeatures(item: Package, locale: string) {
  return localText(item.features, locale)?.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) ?? [];
}
