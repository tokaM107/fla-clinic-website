export type Horse = {
  id: string;
  name_ar: string | null;
  name_en: string | null;
  horse_type: string;
  breed: string | null;
  color: string | null;
  ownership: "clinic" | "customer";
  published: boolean;
};