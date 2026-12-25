import {getTranslations} from "next-intl/server";

export default async function Home() {
  const t = await getTranslations("navigation");

  return (
    <main className="flex flex-1 items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold">FLA Clinic</h1>
        <p className="mt-4 text-xl">{t("home")}</p>
      </div>
    </main>
  );
}