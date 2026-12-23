"use client";

import {useLocale} from "next-intl";
import {usePathname, useRouter} from "@/i18n/navigation";

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const nextLocale = locale === "ar" ? "en" : "ar";

  function switchLocale() {
    router.replace(pathname, {locale: nextLocale});
  }

  return (
    <button onClick={switchLocale} type="button">
      {locale === "ar" ? "English" : "العربية"}
    </button>
  );
}