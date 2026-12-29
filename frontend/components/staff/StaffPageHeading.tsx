import type { ReactNode } from "react";
import styles from "./StaffPageHeading.module.css";

export default function StaffPageHeading({ title, id, children }: {
  title: string;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <header className={styles.header}>
      <h1 id={id}>{title}</h1>
      {children && <div className={styles.actions}>{children}</div>}
    </header>
  );
}
