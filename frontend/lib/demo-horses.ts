export type HorseType = "stallion" | "mare";

export interface DemoHorse {
  slug: string;
  name: { en: string; ar: string };
  type: HorseType;
  breed: { en: string; ar: string };
  color: { en: string; ar: string };
  birthYear: number;
  sire?: string;
  dam?: string;
  achievements: {
    year: number;
    title: { en: string; ar: string };
    organizer?: { en: string; ar: string };
  }[];
  offspring?: string[];
  status?: { en: string; ar: string };
}

// Fictional prototype content. Replace with clinic-approved catalogue data.
export const demoHorses: DemoHorse[] = [
  {
    slug: "barq",
    name: { en: "Barq", ar: "برق" },
    type: "stallion",
    breed: { en: "Arabian", ar: "عربي" },
    color: { en: "Grey", ar: "أشهب" },
    birthYear: 2018,
    sire: "Fictional sire",
    dam: "Fictional dam",
    achievements: [
      {
        year: 2024,
        title: { en: "Regional champion", ar: "بطل إقليمي" },
        organizer: {
          en: "Sample Arabian Horse Show",
          ar: "عرض خيول عربية تجريبي",
        },
      },
      {
        year: 2023,
        title: { en: "Silver medal", ar: "ميدالية فضية" },
        organizer: { en: "Sample Breeders Event", ar: "فعالية مربين تجريبية" },
      },
    ],
    offspring: ["Sample foal A", "Sample foal B"],
  },
  {
    slug: "shaheen",
    name: { en: "Shaheen", ar: "شاهين" },
    type: "stallion",
    breed: { en: "Arabian", ar: "عربي" },
    color: { en: "Bay", ar: "كميت" },
    birthYear: 2019,
    achievements: [],
    offspring: [],
  },
  {
    slug: "aseel",
    name: { en: "Aseel", ar: "أصيل" },
    type: "stallion",
    breed: { en: "Arabian", ar: "عربي" },
    color: { en: "Black", ar: "أدهم" },
    birthYear: 2020,
    achievements: [],
    offspring: [],
  },
  {
    slug: "najma",
    name: { en: "Najma", ar: "نجمة" },
    type: "mare",
    breed: { en: "Arabian", ar: "عربي" },
    color: { en: "Chestnut", ar: "كميت" },
    birthYear: 2019,
    achievements: [],
    status: { en: "Display only", ar: "للعرض فقط" },
  },
  {
    slug: "luluah",
    name: { en: "Luluah", ar: "لؤلؤة" },
    type: "mare",
    breed: { en: "Arabian", ar: "عربي" },
    color: { en: "Grey", ar: "أشهب" },
    birthYear: 2021,
    achievements: [],
    status: { en: "Display only", ar: "للعرض فقط" },
  },
];
