import { addDays, localDateKey } from "@/lib/date/local-date-key";
import type { Sticker } from "@/lib/stickers/albums";
import type { AppLanguage } from "@/types/settings";

export interface AppTheme {
  readonly id: string;
  readonly name: Readonly<Record<AppLanguage, string>>;
  readonly color: string;
  /** Floats in the sky behind every screen while the theme is on. */
  readonly sky: readonly string[];
  /** Stickers only these weeks give out. Every theme comes round again, so nothing is ever lost for good. */
  readonly stickers: readonly Sticker[];
  /** Lesson that suits the theme, used for the adventure's first stop. */
  readonly lesson?: string;
}

interface Festival extends AppTheme {
  /** First and last day, `YYYY-MM-DD`, or `MM-DD` for a date that's the same every year. */
  readonly dates: readonly (readonly [from: string, to: string])[];
}

/**
 * Festivals win over the weekly theme. Diwali, Holi and Eid move each year
 * and need new dates adding here now and then; once they run out, the app
 * simply carries on with weekly themes. Eid depends on the moon being
 * sighted, so its range is a little wider and only covers announced estimates.
 */
const FESTIVALS: readonly Festival[] = [
  {
    id: "new-year",
    name: { en: "Happy New Year!", gu: "નવું વર્ષ મુબારક!", hi: "नया साल मुबारक!" },
    color: "#8E4FD6",
    sky: ["🎉", "🎊", "🥳"],
    stickers: [{ art: "🥳", name: "Party time" }, { art: "🎊", name: "Confetti ball" }],
    dates: [["01-01", "01-03"]],
  },
  {
    id: "uttarayan",
    name: { en: "Kite Festival!", gu: "ઉત્તરાયણની શુભેચ્છા!", hi: "पतंग उत्सव!" },
    color: "#0984E3",
    sky: ["🪁", "☀️", "🪁"],
    stickers: [{ art: "🪁", name: "Kite" }, { art: "☀️", name: "Sunshine" }],
    dates: [["01-12", "01-16"]],
  },
  {
    id: "eid",
    name: { en: "Eid Mubarak!", gu: "ઈદ મુબારક!", hi: "ईद मुबारक!" },
    color: "#168A50",
    sky: ["🌙", "✨", "🌟"],
    stickers: [{ art: "🕌", name: "Mosque" }, { art: "✨", name: "Sparkles" }],
    dates: [["2027-03-08", "2027-03-11"], ["2028-02-26", "2028-02-29"]],
  },
  {
    id: "holi",
    name: { en: "Happy Holi!", gu: "હોળીની શુભેચ્છા!", hi: "होली मुबारक!" },
    color: "#D9378E",
    sky: ["🎨", "🌈", "💦"],
    stickers: [{ art: "🎨", name: "Colors" }, { art: "💦", name: "Splash" }],
    lesson: "colors",
    dates: [["2027-03-20", "2027-03-23"], ["2028-03-09", "2028-03-12"], ["2029-02-27", "2029-03-02"], ["2030-03-18", "2030-03-21"]],
  },
  {
    id: "diwali",
    name: { en: "Happy Diwali!", gu: "દિવાળીની શુભેચ્છા!", hi: "दिवाली मुबारक!" },
    color: "#D97706",
    sky: ["🪔", "🍬", "🪔"],
    stickers: [{ art: "🪔", name: "Diya" }, { art: "🍬", name: "Diwali sweet" }],
    dates: [["2027-10-27", "2027-10-31"], ["2028-10-15", "2028-10-19"], ["2029-11-03", "2029-11-07"], ["2030-10-24", "2030-10-28"]],
  },
  {
    id: "christmas",
    name: { en: "Merry Christmas!", gu: "મેરી ક્રિસમસ!", hi: "मेरी क्रिसमस!" },
    color: "#C0392B",
    sky: ["🎄", "⛄", "🔔"],
    stickers: [{ art: "🎄", name: "Christmas tree" }, { art: "⛄", name: "Snowman" }],
    dates: [["12-20", "12-27"]],
  },
];

const WEEKLY: readonly AppTheme[] = [
  {
    id: "animals",
    name: { en: "Animal Week", gu: "પ્રાણી સપ્તાહ", hi: "जानवर सप्ताह" },
    color: "#1FA866",
    sky: ["🦋", "🐝", "🦜"],
    stickers: [{ art: "🦊", name: "Fox" }, { art: "🦔", name: "Hedgehog" }],
    lesson: "animals",
  },
  {
    id: "space",
    name: { en: "Space Week", gu: "અવકાશ સપ્તાહ", hi: "अंतरिक्ष सप्ताह" },
    color: "#5B4FD0",
    sky: ["🚀", "🪐", "🛸"],
    stickers: [{ art: "👩‍🚀", name: "Space explorer" }, { art: "🤖", name: "Robot" }],
    lesson: "numbers",
  },
  {
    id: "food",
    name: { en: "Yummy Week", gu: "મજેદાર ખોરાક સપ્તાહ", hi: "स्वादिष्ट सप्ताह" },
    color: "#D9378E",
    sky: ["🍎", "🍉", "🍇"],
    stickers: [{ art: "🥭", name: "Mango" }, { art: "🥥", name: "Coconut" }],
    lesson: "fruits",
  },
  {
    id: "dinosaurs",
    name: { en: "Dinosaur Week", gu: "ડાયનાસોર સપ્તાહ", hi: "डायनासोर सप्ताह" },
    color: "#00878D",
    sky: ["🦕", "🌋", "🦖"],
    stickers: [{ art: "🦖", name: "T. rex" }, { art: "🦕", name: "Long-neck dinosaur" }],
    lesson: "alphabet",
  },
  {
    id: "vehicles",
    name: { en: "Zoom Zoom Week", gu: "વાહન સપ્તાહ", hi: "वाहन सप्ताह" },
    color: "#E5533D",
    sky: ["✈️", "🚁", "🎈"],
    stickers: [{ art: "🏎️", name: "Racing car" }, { art: "🚓", name: "Police car" }],
    lesson: "vehicles",
  },
  {
    id: "sea",
    name: { en: "Ocean Week", gu: "સમુદ્ર સપ્તાહ", hi: "समुद्र सप्ताह" },
    color: "#0984E3",
    sky: ["🐠", "🐬", "🐙"],
    stickers: [{ art: "🪼", name: "Jellyfish" }, { art: "🦞", name: "Lobster" }],
    lesson: "shapes",
  },
  {
    id: "music",
    name: { en: "Music Week", gu: "સંગીત સપ્તાહ", hi: "संगीत सप्ताह" },
    color: "#8E4FD6",
    sky: ["🎵", "🎸", "🎵"],
    stickers: [{ art: "🎸", name: "Guitar" }, { art: "🥁", name: "Drum" }],
    lesson: "birds",
  },
  {
    id: "garden",
    name: { en: "Garden Week", gu: "બગીચા સપ્તાહ", hi: "बगीचा सप्ताह" },
    color: "#3E9B3A",
    sky: ["🌻", "🐞", "🌷"],
    stickers: [{ art: "🌺", name: "Hibiscus" }, { art: "🐿️", name: "Squirrel" }],
    lesson: "vegetables",
  },
];

export const ALL_THEMES: readonly AppTheme[] = [...FESTIVALS, ...WEEKLY];

const MS_PER_DAY = 86_400_000;

/** Counts Mondays, so the theme changes at the start of each week. */
function weekNumber(dateKey: string): number {
  const days = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / MS_PER_DAY);
  return Math.floor((days + 3) / 7); // 1970-01-01 was a Thursday.
}

export function themeFor(dateKey: string): AppTheme {
  const festival = FESTIVALS.find(({ dates }) =>
    dates.some(([from, to]) => {
      const day = from.length === 5 ? dateKey.slice(5) : dateKey;
      return day >= from && day <= to;
    }),
  );
  return festival ?? (WEEKLY[weekNumber(dateKey) % WEEKLY.length] as AppTheme);
}

/** True on the theme's first day, when it's worth announcing. */
export function isThemeNew(today: Date = new Date()): boolean {
  return themeFor(localDateKey(today)).id !== themeFor(localDateKey(addDays(today, -1))).id;
}
