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

export type HorseDetail = Horse & {
  owner_id: string | null;
  owner_name: string | null;
};
