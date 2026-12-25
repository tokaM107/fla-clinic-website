import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { HorseDetail } from "@/components/staff/Horse";
import HorseProfile from "@/components/staff/HorseProfile";
import StaffSignIn from "@/components/staff/StaffSignIn";
import { getStaffAccess } from "../../staff-access";

export default async function HorsePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;

  const { id } = await params;
  const t = await getTranslations("StaffHorses");
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
  let horse: HorseDetail | null = null;
  let message = "";
  let needsSignIn = false;

  try {
    const response = await fetch(
      `${backendUrl}/api/staff/horses/${encodeURIComponent(id)}`,
      {
        headers: { Cookie: access.cookie },
        cache: "no-store",
      },
    );
    if (response.status === 401) {
      needsSignIn = true;
    } else if (response.status === 403) {
      message = t("forbidden");
    } else if (response.status === 404 || response.status === 400) {
      message = t("notFound");
    } else if (!response.ok) {
      message = t("error");
    } else {
      horse = await response.json();
    }
  } catch {
    message = t("error");
  }

  if (needsSignIn) return <StaffSignIn />;

  return (
    <section>
      <Link href="/staff/horses" className="underline underline-offset-4">
        {t("back")}
      </Link>
      {horse ? (
        <HorseProfile horse={horse} />
      ) : (
        <p role="alert">{message || t("error")}</p>
      )}
    </section>
  );
}
