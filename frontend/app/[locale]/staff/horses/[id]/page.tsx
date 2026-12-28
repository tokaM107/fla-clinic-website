import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { parentFields, type HorseDetail } from "@/components/staff/Horse";
import HorseProfile from "@/components/staff/HorseProfile";
import StaffSignIn from "@/components/staff/StaffSignIn";
import { getStaffAccess } from "../../staff-access";
import HorseEditForm from "@/components/staff/HorseEditForm";
import HorsePedigree from "@/components/staff/HorsePedigree";

export default async function HorsePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getStaffAccess();
  if (access.status !== "allowed") return null;

  const { id } = await params;
  const t = await getTranslations("StaffHorses");
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
  async function saveHorse(formData: FormData) {
    "use server";

    const access = await getStaffAccess();
    if (access.status !== "allowed") return "accessError";

    const fields = ["name_ar", "name_en"];
    const values: Record<string, string | boolean | null> = Object.fromEntries(
      fields.map((field) => [
        field,
        String(formData.get(field) ?? "").trim() || null,
      ]),
    );

    if (!values.name_ar && !values.name_en) return "nameRequired";

    for (const { name } of parentFields) {
      const parent = formData.get(name);
      if (typeof parent === "string") values[name] = parent || null;
    }

    const program = formData.get("embryo_transfer_program");
    if (typeof program === "string") {
      if (program !== "" && program !== "true" && program !== "false") return "invalidMareFields";
      values.embryo_transfer_program = program === "" ? null : program === "true";
      for (const field of ["embryo_transfer_role", "mare_availability", "production_record"]) {
        const value = formData.get(field);
        if (typeof value === "string") values[field] = value.trim() || null;
      }
    }

    for (const field of ["breed", "color"] as const) {
      const selection = formData.get(`${field}Selection`);
      if (selection === "other") {
        const ar = String(formData.get(`${field}NameAr`) ?? "").trim();
        const en = String(formData.get(`${field}NameEn`) ?? "").trim();
        if (!ar || !en) return field === "breed" ? "breedRequired" : "colorRequired";
        values[field] = en;
        values[`${field}_label_ar`] = ar;
        values[`${field}_label_en`] = en;
      } else if (typeof selection === "string" && selection.startsWith("code:")) {
        values[field] = selection.slice(5);
      } else if (selection === "") {
        values[field] = null;
      } else {
        return "saveError";
      }
    }

    try {
      const response = await fetch(
        `${backendUrl}/api/staff/horses/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            Cookie: access.cookie,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        },
      );

      if (response.status === 401 || response.status === 403) {
        return "accessError";
      }
      if (response.status === 409) {
        const { field } = await response.json();
        if (field === "breed") return "breedConflict";
        if (field === "color") return "colorConflict";
      }
      if (response.status === 400) {
        const { code } = await response.json();
        if (code === "invalidSire") return "invalidSire";
        if (code === "invalidDam") return "invalidDam";
        if (code === "pedigreeCycle") return "pedigreeCycle";
        if (code === "invalidMareFields") return "invalidMareFields";
      }

      return response.ok ? "saved" : "saveError";
    } catch {
      return "saveError";
    }
  }


  let horse: HorseDetail | null = null;
  let message = "";
  let needsSignIn = false;

  try {
    const response = await fetch(
      `${backendUrl}/api/staff/horses/${encodeURIComponent(id)}`,
      {
        headers: { Cookie: access.cookie },
        cache: "no-store",
      },
    );
    if (response.status === 401) {
      needsSignIn = true;
    } else if (response.status === 403) {
      message = t("forbidden");
    } else if (response.status === 404 || response.status === 400) {
      message = t("notFound");
    } else if (!response.ok) {
      message = t("error");
    } else {
      horse = await response.json();
    }
  } catch {
    message = t("error");
  }

  if (needsSignIn) return <StaffSignIn />;

  return (
    <section>
      <Link href="/staff/horses" className="underline underline-offset-4">
        {t("back")}
      </Link>
      {horse ? (
        <>
          <HorseProfile horse={horse} />
          <HorsePedigree pedigree={horse.pedigree ?? []} />
          {horse.ownership === "clinic" && (
            <HorseEditForm horse={horse} saveHorse={saveHorse} />
          )}
        </>
      ) : (
        <p role="alert">{message || t("error")}</p>
      )}
    </section>
  );
}
