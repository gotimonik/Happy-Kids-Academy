import { normalizePathname } from "@/components/shared/static-link";

/**
 * The app's own "where did I come from" list, used by the on-screen Back
 * button and the Android hardware Back button alike, so both always do the
 * same thing.
 *
 * Raw browser history isn't used for this because it can loop: going "up"
 * from a lesson to its category adds a new history entry, so the next
 * `history.back()` returned to the lesson, and a child could never get home.
 * Here, visiting a page that's already in the trail cuts the trail back to
 * it, so every Back press is guaranteed to get closer to Home.
 *
 * Lives in sessionStorage so it survives a page reload but starts fresh
 * each time the app is opened.
 */
const STORAGE_KEY = "hka:trail";
const MAX_LENGTH = 20;

/** Pages opened from the tab bar: reaching one always restarts the trail. */
export const TAB_ROOTS = ["/", "/games", "/rewards", "/parents"] as const;

function isTabRoot(path: string): boolean {
  return (TAB_ROOTS as readonly string[]).includes(path);
}

function readTrail(): string[] {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((entry): entry is string => typeof entry === "string") : [];
  } catch {
    return [];
  }
}

function writeTrail(trail: readonly string[]) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trail.slice(-MAX_LENGTH)));
  } catch {
    // Storage unavailable: Back falls back to `parentPath`.
  }
}

/** Pure trail update for arriving at `path`; exported separately so it's easy to reason about. */
export function nextTrail(trail: readonly string[], path: string): string[] {
  if (path === "/") return ["/"];
  if (isTabRoot(path)) return ["/", path];
  const existing = trail.indexOf(path);
  return existing >= 0 ? trail.slice(0, existing + 1) : [...trail, path];
}

export function recordVisit(pathname: string) {
  writeTrail(nextTrail(readTrail(), normalizePathname(pathname)));
}

/** The page "above" a route, for when there's no trail (e.g. opened from a shared link). */
export function parentPath(path: string): string {
  const learn = /^\/learn\/([^/]+)\/[^/]+$/.exec(path);
  if (learn) return `/learn/${learn[1]}`;
  if (/^\/learn\/[^/]+$/.test(path)) return "/";
  if (["/study-coach", "/settings", "/privacy-policy", "/terms", "/disclaimer", "/accessibility"].includes(path)) {
    return "/parents";
  }
  const cut = path.lastIndexOf("/");
  return cut <= 0 ? "/" : path.slice(0, cut);
}

/** Where Back should go from the current page, or `null` when already at Home. */
export function backTarget(): string | null {
  const path = normalizePathname(window.location.pathname);
  if (path === "/") return null;

  // Times Tables shows its quiz under the same path with `?table=…`: Back
  // leaves the quiz for the table picker first.
  if (path === "/games/times-tables" && new URLSearchParams(window.location.search).has("table")) return path;

  const trail = readTrail();
  const position = trail.lastIndexOf(path);
  const previous = position > 0 ? trail[position - 1] : undefined;
  return previous ?? parentPath(path);
}
