import { permanentRedirect } from "next/navigation";

export default async function LegacyPackagePage({
  params,
}: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  permanentRedirect(`/${locale}/staff/prices/packages/${encodeURIComponent(slug)}`);
}
