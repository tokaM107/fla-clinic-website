type HorseLabels = {
  type: string;
  breed: string | null;
  color: string | null;
  ownership: string | null;
  publication: string | null;
};

export type Horse = {
  id: string;
  name_ar: string | null;
  name_en: string | null;
  horse_type: string;
  breed: string | null;
  color: string | null;
  ownership: "clinic" | "customer";
  published: boolean;
  labels?: Partial<Record<"ar" | "en", HorseLabels>> | null;
};

type HorseDisplayOption = { code: string; label_ar: string; label_en: string };
type HorseName = Pick<Horse, "id" | "name_ar" | "name_en">;
export type PedigreeEntry = HorseName & { branch: string };

export const parentFields = [
  { name: "sire_id", label: "sire", type: "stallion" },
  { name: "dam_id", label: "dam", type: "mare" },
] as const;
export const mareRoleOptions = ["donor", "recipient"] as const;
export const mareAvailabilityOptions = ["for_sale", "for_service", "display_only"] as const;

export type HorseDetail = Horse & {
  owner_id: string | null;
  owner_name: string | null;
  color_options?: HorseDisplayOption[];
  breed_options?: HorseDisplayOption[];
  sire_id: string | null;
  dam_id: string | null;
  parent_options: (HorseName & {
    horse_type: string;
    color_ar: string | null;
    color_en: string | null;
  })[] | null;
  pedigree: PedigreeEntry[];
  embryo_transfer_program: boolean | null;
  embryo_transfer_role: (typeof mareRoleOptions)[number] | null;
  mare_availability: (typeof mareAvailabilityOptions)[number] | null;
  production_record: string | null;
};
