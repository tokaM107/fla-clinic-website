"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Sidebar from "./Sidebar";
import styles from "./MobileNavigation.module.css";

export default function MobileNavigation() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations("StaffSidebar");

  function closeMenu() {
    dialogRef.current?.close();
    setIsOpen(false);
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 769px)");
    function handleResize() {
      if (desktop.matches) {
        dialogRef.current?.close();
      }
    }
    desktop.addEventListener("change", handleResize);
    return () => desktop.removeEventListener("change", handleResize);
  }, []);

  return (
    <div className={styles.mobileNavigation}>
      <button
        type="button"
        className={styles.menuButton}
        aria-label={t("openMenu")}
        aria-controls="mobile-staff-navigation"
        aria-expanded={isOpen}
        onClick={() => {
          dialogRef.current?.showModal();
          setIsOpen(true);
        }}
      >
        <span className={styles.menuIcon} aria-hidden="true">☰</span>
      </button>
      <dialog
        ref={dialogRef}
        id="mobile-staff-navigation"
        className={styles.drawer}
        aria-label={t("navigation")}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <Sidebar onNavigate={closeMenu} onClose={closeMenu} />
      </dialog>
    </div>
  );
}
