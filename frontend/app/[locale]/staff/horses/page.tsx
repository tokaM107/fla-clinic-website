import StaffPageHeading from "@/components/staff/StaffPageHeading";
import { Suspense } from "react";
import { getStaffAccess } from "../staff-access";
import { getTranslations } from "next-intl/server";
import HorseTable from "@/components/staff/HorseTable";
import StaffSignIn from "@/components/staff/StaffSignIn";
import type { Horse } from "@/components/staff/Horse";

export default async function HorsesPage() {
  const sidebar = await getTranslations("StaffSidebar");
  const t = await getTranslations("StaffHorses");
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;

  return (
    <section>
      <StaffPageHeading title={sidebar("horses")} />
      <Suspense fallback={<p role="status">{t("loading")}</p>}>
        <HorseList cookie={access.cookie} />
      </Suspense>
    </section>
  );
}

async function HorseList({ cookie }: { cookie: string }) {
  const t = await getTranslations("StaffHorses");
  let horses: Horse[] = [];
  let message = "";
  let needsSignIn = false;

  try {
    const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
    const response = await fetch(`${backendUrl}/api/staff/horses`, {
      headers: { Cookie: cookie },
      cache: "no-store",
    });

    if (response.status === 401) {
      needsSignIn = true;
    } else if (response.status === 403) {
      message = t("forbidden");
    } else if (!response.ok) {
      message = t("error");
    } else {
      const data: unknown = await response.json();
      if (Array.isArray(data)) {
        horses = data;
      } else {
        message = t("error");
      }
    }
  } catch {
    message = t("error");
  }

  if (needsSignIn) return <StaffSignIn />;
  if (message) return <p role="alert">{message}</p>;
  if (!horses.length) return <p>{t("empty")}</p>;
  return <HorseTable horses={horses} />;
}
