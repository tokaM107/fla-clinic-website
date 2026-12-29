import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Amiri, Cormorant_Garamond, Manrope, Tajawal } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { hasLocale } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import Script from "next/script";
import { routing } from "@/i18n/routing";
import "../globals.css";

const amiri = Amiri({ variable: "--font-amiri", weight: ["400", "700"], subsets: ["arabic"], display: "swap", preload: false });
const tajawal = Tajawal({ variable: "--font-tajawal", weight: ["400", "500", "700"], subsets: ["arabic"], display: "swap", preload: false });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], display: "swap", preload: false });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap", preload: false });

const restoreTheme = `try {
  const theme = localStorage.getItem("fla-theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {}`;

export const metadata: Metadata = {
  title: "FLA Clinic",
  description: "Equine Veterinary Clinic"
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const messages = await getMessages();

  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${amiri.variable} ${tajawal.variable} ${cormorant.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="restore-theme" strategy="beforeInteractive">
          {restoreTheme}
        </Script>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
