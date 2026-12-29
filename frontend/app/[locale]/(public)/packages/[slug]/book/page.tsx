import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import StaffSignIn from "@/components/staff/StaffSignIn";
import SwitchAccount from "@/components/staff/SwitchAccount";
import { Link } from "@/i18n/navigation";
import { backendUrl, getPackage, localText } from "../../package-data";
import styles from "../../packages.module.css";
import BookingForm, { type BookingOptions } from "./BookingForm";

export default async function BookPackage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [item, t, locale, cookieStore] = await Promise.all([
    getPackage(slug), getTranslations("Packages"), getLocale(), cookies(),
  ]);
  if (!item) notFound();

  const session = cookieStore.get("fla_session");
  let status = 401;
  let options: BookingOptions | null = null;
  if (session) {
    try {
      const response = await fetch(`${backendUrl}/api/bookings/options`, {
        headers: { Cookie: `fla_session=${encodeURIComponent(session.value)}` },
        cache: "no-store",
      });
      status = response.status;
      if (response.ok) options = await response.json();
    } catch {
      status = 500;
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <Link href={`/packages/${slug}`} className="underline underline-offset-4">{t("details")}</Link>
        <div className={styles.details}>
          <h1 className={styles.title}>{localText(item.name, locale)}</h1>
          <div className={styles.card}>
            <h2>{t("request")}</h2>
            {options ? (
              <BookingForm options={options} packageId={item.id} slug={item.slug} transportMode={item.transportMode} transportRegions={item.transportRegions} />
            ) : status === 401 ? (
              <StaffSignIn customer />
            ) : status === 403 ? (
              <><p>{t("customerOnly")}</p><SwitchAccount /></>
            ) : (
              <p role="alert">{t("bookingError")}</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
