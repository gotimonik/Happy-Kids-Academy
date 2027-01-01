import { GAME_REGISTRY } from "@/features/games/game-registry";
import { getStory } from "@/lib/bedtime/stories";
import { getBrainGame } from "@/lib/brain/brain-games";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { CategorySlug } from "@/types/category";

/** Short names for the header. Kept here rather than importing the category
 * data, which would put every lesson's full content in the shared bundle. */
const CATEGORY_TITLES: Record<CategorySlug, string> = {
  alphabet: "Alphabet",
  numbers: "Numbers",
  math: "Math",
  shapes: "Shapes",
  colors: "Colors",
  animals: "Animals",
  birds: "Birds",
  fruits: "Fruits",
  vegetables: "Vegetables",
  vehicles: "Vehicles",
  "body-parts": "Body Parts",
  gujarati: "ગુજરાતી",
  hindi: "हिंदी",
};

const TRANSLATED_TITLES: Record<string, TranslationKey> = {
  "/games": "nav.games",
  "/brain": "brain.title",
  "/pet": "pet.title",
  "/stickers": "stickers.title",
  "/world": "world.title",
  "/bedtime": "bedtime.title",
  "/children": "children.title",
  "/rewards": "nav.rewards",
  "/rewards/certificate": "certificate.title",
  "/parents": "nav.parents",
  "/study-coach": "home.tile.coachTitle",
  "/settings": "settings.title",
  "/daily-challenge": "dailyChallenge.title",
  "/quiz": "home.tile.quizTitle",
  "/privacy-policy": "footer.privacyPolicy",
  "/terms": "footer.termsOfUse",
  "/disclaimer": "footer.disclaimer",
  "/accessibility": "footer.accessibility",
};

const PLAIN_TITLES: Record<string, string> = {
  "/games/drawing/gallery": "My Drawings",
  "/games/coloring/gallery": "My Colorings",
  "/study-coach/daily-routine": "30-Minute Routine",
  "/study-coach/treasure-hunt": "Treasure Hunt",
  "/study-coach/game-variations": "Customize Game",
  "/progress": "Progress",
};

/** The header title for a route, or `null` for Home (which shows the app name). */
export function pageTitle(path: string, t: (key: TranslationKey) => string): string | null {
  if (path === "/") return null;
  const key = TRANSLATED_TITLES[path];
  if (key) return t(key);

  const learn = /^\/learn\/([^/]+)(?:\/([^/]+))?$/.exec(path);
  if (learn) return CATEGORY_TITLES[learn[1] as CategorySlug] ?? "";

  if (path.startsWith("/brain/")) return getBrainGame(path.slice("/brain/".length))?.title ?? "";

  if (path.startsWith("/bedtime/")) return getStory(path.slice("/bedtime/".length))?.title ?? "";

  return PLAIN_TITLES[path] ?? GAME_REGISTRY.find((game) => game.href === path)?.title ?? "";
}

/**
 * True while a child is inside an activity. The tab bar hides there: it
 * frees up room for the game and removes a way to leave by accident.
 */
export function isActivityRoute(path: string): boolean {
  return (
    /^\/learn\/[^/]+\/[^/]+$/.test(path) ||
    /^\/(games|brain|bedtime)\/.+$/.test(path) ||
    path === "/quiz" ||
    path === "/daily-challenge"
  );
}
