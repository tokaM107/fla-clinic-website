import styles from "./RecentBookings.module.css";
import { useTranslations, useLocale } from "next-intl";



const bookings = [
    {
        id: 101,
        horse: { ar: "برق", en: "Barq" },
        service: {
            ar: "كشف بيطري",
            en: "Veterinary Examination",
        },
        status: "confirmed",
    },
    {
        id: 102,
        horse: { ar: "نجمة", en: "Najma" },
        service: {
            ar: "تلقيح",
            en: "Breeding",
        },
        status: "requested",
    },
];

export default function RecentBookings() {
    const t = useTranslations("StaffDashboard");
    const locale = useLocale();
    const language = locale === "ar" ? "ar" : "en";
    return (
        <section className={styles.container}>
            <h2>{t("recentBookings")}</h2>

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th scope="col">{t("bookingId")}</th>
                        <th scope="col">{t("horse")}</th>
                        <th scope="col">{t("service")}</th>
                        <th scope="col">{t("status")}</th>
                    </tr>
                </thead>

                <tbody>
                    {bookings.map((booking) => (
                        <tr key={booking.id}>
                            <td>{booking.id}</td>
                            <td>{booking.horse[language]}</td>
                            <td>{booking.service[language]}</td>
                            <td>{t(booking.status)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}