import Sidebar from "@/components/staff/Sidebar";
import styles from "./staff.module.css";
import Header from "@/components/staff/Header";

export default function StaffLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className={styles.container}>
            <div className={styles.desktopSidebar}>
                <Sidebar />
            </div>

            <div className={styles.workspace}>
                <Header />

                <main className={styles.content}>
                    {children}
                </main>
            </div>
        </div>
    );
}
