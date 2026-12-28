import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import HorseTable from "@/components/staff/HorseTable";
import type { Horse } from "@/components/staff/Horse";
import StaffSignIn from "@/components/staff/StaffSignIn";
import { getStaffAccess } from "../../staff-access";
import styles from "../../staff.module.css";

type CustomerDetail = {
  id: string;
  display_name: string;
  horses: Horse[];
};

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;

  const { id } = await params;
  const t = await getTranslations("StaffCustomers");
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";

  let customer: CustomerDetail | null = null;
  let message = "";
  let needsSignIn = false;

  try {
    const response = await fetch(
      `${backendUrl}/api/staff/customers/${encodeURIComponent(id)}`,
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
      customer = await response.json();
    }
  } catch {
    message = t("error");
  }

  if (needsSignIn) return <StaffSignIn />;

  return (
    <section>
      <Link href="/staff/customers" className="underline underline-offset-4">
        {t("back")}
      </Link>

      {customer ? (
        <>
          <h1 className={styles.pageTitle}>
            <bdi>{customer.display_name}</bdi>
          </h1>
          {customer.horses.length ? (
            <HorseTable horses={customer.horses} />
          ) : (
            <p>{t("noHorses")}</p>
          )}
        </>
      ) : (
        <p role="alert">{message || t("error")}</p>
      )}
    </section>
  );
}