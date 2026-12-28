import { Link } from "@/i18n/navigation";
import styles from "./StatCard.module.css";

type StatCardProps = {
  title: string;
  value: string | number;
  href: string;
};

export default function StatCard({
  title,
  value,
  href,
}: StatCardProps) {
  return (
    <Link href={href} className={styles.card}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.value}>{value}</p>
    </Link>
  );
}
