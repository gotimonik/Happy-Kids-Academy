/**
 * Remembers how far down each page was scrolled, so going Back to a long
 * list (Home, Games) returns to the tile that was tapped instead of the top.
 */
const positions = new Map<string, number>();
let restoreNext = false;

export function rememberScroll(path: string, top: number) {
  positions.set(path, top);
}

/** Call right before a Back navigation. */
export function markBackNavigation() {
  restoreNext = true;
}

/** The position to open `path` at. Anything other than a Back navigation starts at the top. */
export function consumeScrollTarget(path: string): number {
  const top = restoreNext ? (positions.get(path) ?? 0) : 0;
  restoreNext = false;
  return top;
}
