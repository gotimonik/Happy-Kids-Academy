import { createJSONStorage } from "zustand/middleware";

/**
 * Keeps each child's progress apart on a shared phone.
 *
 * Every store that belongs to a child saves through `childStorage()`, which
 * puts the child's id in front of the key. The first child has an empty id
 * and so keeps the plain keys used before there were profiles: nobody's
 * existing stars are lost.
 *
 * The id is read once per page load. Switching child reloads the app, so
 * nothing held in memory for one child can be saved over another's.
 */
const ACTIVE_KEY = "hka-active-child";
export const FIRST_CHILD_ID = "";

/** Every store saved per child. Used to erase a removed child's data, so a new store must be listed here. */
const CHILD_STORE_NAMES = [
  "hka-progress",
  "hka-streak",
  "hka-daily-challenge",
  "hka-daily-pick",
  "hka-lesson-position",
  "hka-writing-practice",
  "hka-brain",
  "hka-activity",
  "hka-play-time",
  "hka-pet",
  "hka-stickers",
  "hka-world",
  "hka-drawings",
  "hka-colorings",
] as const;
export type ChildStoreName = (typeof CHILD_STORE_NAMES)[number];

let activeId: string | null = null;

export function activeChildId(): string {
  if (activeId === null) {
    try {
      activeId = window.localStorage.getItem(ACTIVE_KEY) ?? FIRST_CHILD_ID;
    } catch {
      activeId = FIRST_CHILD_ID;
    }
  }
  return activeId;
}

function keyFor(childId: string, name: string): string {
  return childId === FIRST_CHILD_ID ? name : `${childId}:${name}`;
}

/** Storage options for a store that belongs to one child: `persist(…, childStorage("hka-pet"))`. */
export function childStorage<S>(name: ChildStoreName) {
  return {
    name,
    // Throws where there's no `window` (building the pages), which zustand takes as "no storage".
    storage: createJSONStorage<S>(() => {
      const local = window.localStorage;
      return {
        getItem: (key) => local.getItem(keyFor(activeChildId(), key)),
        setItem: (key, value) => local.setItem(keyFor(activeChildId(), key), value),
        removeItem: (key) => local.removeItem(keyFor(activeChildId(), key)),
      };
    }),
  };
}

/** Hands the app to another child and starts again from Home. */
export function switchToChild(childId: string) {
  // `activeId` stays as it is: anything saved while this page closes still belongs to the child who was playing.
  activeChildId();
  window.localStorage.setItem(ACTIVE_KEY, childId);
  window.location.replace("/");
}

export function eraseChildData(childId: string) {
  for (const name of CHILD_STORE_NAMES) window.localStorage.removeItem(keyFor(childId, name));
}
