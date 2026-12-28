"use client";

import { useTranslations } from "next-intl";
import styles from "./ThemeToggle.module.css";

export default function ThemeToggle() {
  const t = useTranslations("Theme");

  function toggleTheme() {
    const root = document.documentElement;
    const current = root.dataset.theme ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;

    try {
      window.localStorage.setItem("fla-theme", next);
    } catch {
      // The current page can still switch when storage is unavailable.
    }
  }

  return (
    <button type="button" className={styles.button} onClick={toggleTheme}>
      <span className={styles.light}>{t("light")}</span>
      <span className={styles.dark}>{t("dark")}</span>
    </button>
  );
}
