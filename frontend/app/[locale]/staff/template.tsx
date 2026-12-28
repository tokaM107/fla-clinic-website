import { getTranslations } from "next-intl/server";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import Header from "@/components/staff/Header";
import Sidebar from "@/components/staff/Sidebar";
import StaffSignIn from "@/components/staff/StaffSignIn";
import SwitchAccount from "@/components/staff/SwitchAccount";
import { getStaffAccess } from "./staff-access";
import styles from "./staff.module.css";

export default async function StaffTemplate({ children }: { children: React.ReactNode }) {
  const access = await getStaffAccess();
  if (access.status !== "allowed") {
    const t = await getTranslations("StaffAccess");
    return (
      <main className="mx-auto w-full max-w-md p-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>
        {access.status === "signIn" ? (
          <StaffSignIn />
        ) : (
          <>
            <p role="alert">{t(access.status)}</p>
            {access.status === "forbidden" && <SwitchAccount />}
          </>
        )}
      </main>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.desktopSidebar}>
        <Sidebar />
      </div>
      <div className={styles.workspace}>
        <Header displayName={access.displayName} />
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
