import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import StaffSignIn from "@/components/staff/StaffSignIn";
import tableStyles from "@/components/staff/HorseTable.module.css";
import { getStaffAccess } from "../staff-access";
import styles from "../staff.module.css";

import { Link } from "@/i18n/navigation";

type Customer = {
  id: string;
  display_name: string;
  horse_count: number;
};

export default async function CustomersPage() {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;

  const sidebar = await getTranslations("StaffSidebar");
  const t = await getTranslations("StaffCustomers");

  return (
    <section>
      <h1 id="customers-title" className={styles.pageTitle}>
        {sidebar("customers")}
      </h1>
      <Suspense fallback={<p role="status">{t("loading")}</p>}>
        <CustomerList cookie={access.cookie} />
      </Suspense>
    </section>
  );
}

async function CustomerList({ cookie }: { cookie: string }) {
  const t = await getTranslations("StaffCustomers");
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";

  let customers: Customer[] = [];
  let message = "";
  let needsSignIn = false;

  try {
    const response = await fetch(`${backendUrl}/api/staff/customers`, {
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
        customers = data;
      } else {
        message = t("error");
      }
    }
  } catch {
    message = t("error");
  }

  if (needsSignIn) return <StaffSignIn />;
  if (message) return <p role="alert">{message}</p>;
  if (!customers.length) return <p>{t("empty")}</p>;

  return (
    <table className={tableStyles.table} aria-labelledby="customers-title" role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">{t("name")}</th>
          <th scope="col" role="columnheader">{t("horseCount")}</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {customers.map((customer) => (
          <tr key={customer.id} role="row">
            <th scope="row" role="rowheader">
              <Link
                href={`/staff/customers/${customer.id}`}
                className="underline underline-offset-4"
              >
                <bdi>{customer.display_name}</bdi>
              </Link>
            </th>
            <td role="cell" data-label={t("horseCount")}>
              {customer.horse_count}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}