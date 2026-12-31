import type { Locale } from "./config";

// Copy for /new-year. The wish is signed by Umar, so it is his to rewrite.

export type NewYearCopy = {
  metaTitle: string;
  metaDescription: string;
  counting: string;
  arrived: string;
  untilMidnight: string;
  welcome: string;
  wish: string;
  units: { days: string; hours: string; minutes: string; seconds: string };
  preview: string;
  replay: string;
  stopPreview: string;
  firework: string;
  worldTitle: string;
  worldLead: string;
  arrivedThere: string;
  home: string;
  cities: Record<CityId, string>;
};

export const CITIES = [
  { id: "auckland", zone: "Pacific/Auckland" },
  { id: "sydney", zone: "Australia/Sydney" },
  { id: "tokyo", zone: "Asia/Tokyo" },
  { id: "delhi", zone: "Asia/Kolkata" },
  { id: "abudhabi", zone: "Asia/Dubai" },
  { id: "berlin", zone: "Europe/Berlin" },
  { id: "london", zone: "Europe/London" },
  { id: "newyork", zone: "America/New_York" },
  { id: "losangeles", zone: "America/Los_Angeles" },
  { id: "honolulu", zone: "Pacific/Honolulu" },
] as const;

export type CityId = (typeof CITIES)[number]["id"];

export const newYearCopy: Record<Locale, NewYearCopy> = {
  en: {
    metaTitle: "Happy New Year from Umar Suhail",
    metaDescription: "A countdown to midnight among the stars, and a wish for the year ahead.",
    counting: "Counting down to {year}",
    arrived: "Happy New Year",
    untilMidnight: "until midnight where you are",
    welcome: "{year} is here",
    wish: "Wherever you are when the clock turns, I wish you good health, good work and good company all year.",
    units: { days: "days", hours: "hours", minutes: "minutes", seconds: "seconds" },
    preview: "See midnight now",
    replay: "Play midnight again",
    stopPreview: "Back to the countdown",
    firework: "Launch a firework",
    worldTitle: "Midnight around the world",
    worldLead: "The new year travels west. These are the stops on its way.",
    arrivedThere: "Already in {year}",
    home: "Umar is here",
    cities: {
      auckland: "Auckland", sydney: "Sydney", tokyo: "Tokyo", delhi: "New Delhi",
      abudhabi: "Abu Dhabi", berlin: "Berlin", london: "London", newyork: "New York",
      losangeles: "Los Angeles", honolulu: "Honolulu",
    },
  },
  de: {
    metaTitle: "Frohes neues Jahr von Umar Suhail",
    metaDescription: "Ein Countdown bis Mitternacht zwischen den Sternen und ein Wunsch für das neue Jahr.",
    counting: "Countdown bis {year}",
    arrived: "Frohes neues Jahr",
    untilMidnight: "bis Mitternacht bei dir",
    welcome: "{year} ist da",
    wish: "Wo auch immer du bist, wenn die Uhr umspringt: Ich wünsche dir für das ganze Jahr Gesundheit, gute Arbeit und gute Gesellschaft.",
    units: { days: "Tage", hours: "Stunden", minutes: "Minuten", seconds: "Sekunden" },
    preview: "Mitternacht jetzt ansehen",
    replay: "Mitternacht noch einmal",
    stopPreview: "Zurück zum Countdown",
    firework: "Feuerwerk zünden",
    worldTitle: "Mitternacht rund um die Welt",
    worldLead: "Das neue Jahr wandert nach Westen. Das sind seine Stationen.",
    arrivedThere: "Schon in {year}",
    home: "Hier ist Umar",
    cities: {
      auckland: "Auckland", sydney: "Sydney", tokyo: "Tokio", delhi: "Neu-Delhi",
      abudhabi: "Abu Dhabi", berlin: "Berlin", london: "London", newyork: "New York",
      losangeles: "Los Angeles", honolulu: "Honolulu",
    },
  },
  ar: {
    metaTitle: "سنة جديدة سعيدة من عمر سهيل",
    metaDescription: "عدّ تنازلي حتى منتصف الليل بين النجوم، وأمنية للعام الجديد.",
    counting: "العدّ التنازلي لعام {year}",
    arrived: "سنة جديدة سعيدة",
    untilMidnight: "حتى منتصف الليل عندك",
    welcome: "حلّ عام {year}",
    wish: "أينما كنت حين تدق الساعة، أتمنى لك عامًا مليئًا بالصحة والعمل الطيب والصحبة الطيبة.",
    units: { days: "يوم", hours: "ساعة", minutes: "دقيقة", seconds: "ثانية" },
    preview: "شاهد منتصف الليل الآن",
    replay: "أعد مشهد منتصف الليل",
    stopPreview: "العودة إلى العدّ التنازلي",
    firework: "أطلق ألعابًا نارية",
    worldTitle: "منتصف الليل حول العالم",
    worldLead: "العام الجديد يسافر غربًا، وهذه محطاته.",
    arrivedThere: "دخلت عام {year}",
    home: "عمر هنا",
    cities: {
      auckland: "أوكلاند", sydney: "سيدني", tokyo: "طوكيو", delhi: "نيودلهي",
      abudhabi: "أبوظبي", berlin: "برلين", london: "لندن", newyork: "نيويورك",
      losangeles: "لوس أنجلوس", honolulu: "هونولولو",
    },
  },
};
