import { EMOJI_ART } from "./emoji-art.generated";
import { pictureSrc } from "./pictures";

/** One emoji, including multi-part ones joined with a zero-width joiner, or one of our own `:pictures:`. */
const EMOJI_PATTERN =
  /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u231A-\u23FF]\uFE0F?(?:\u200D[\u{1F000}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*|:[a-z-]+:/gu;

/** Path to the 3D picture for an emoji, or `null` if there isn't one. */
export function emojiArtSrc(emoji: string): string | null {
  const picture = pictureSrc(emoji);
  if (picture) return picture;
  const key = Array.from(emoji)
    .filter((char) => char !== "\uFE0F")
    .map((char) => (char.codePointAt(0) ?? 0).toString(16).padStart(4, "0"))
    .join("-");
  return EMOJI_ART.has(key) ? `/images/emoji/${key}.webp` : null;
}

/** Splits text into plain runs and emoji that have a 3D picture. */
export function splitEmoji(text: string): { text: string; src: string | null }[] {
  const parts: { text: string; src: string | null }[] = [];
  let last = 0;
  for (const match of text.matchAll(EMOJI_PATTERN)) {
    const src = emojiArtSrc(match[0]);
    if (!src) continue;
    if (match.index > last) parts.push({ text: text.slice(last, match.index), src: null });
    parts.push({ text: match[0].replace(/^:|:$/g, ""), src });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), src: null });
  return parts;
}

/** Loads pictures ahead of a game where they're only shown for a moment. Gives up waiting after `maxWaitMs`. */
export function preloadEmoji(emojis: readonly string[], maxWaitMs = 2500): Promise<unknown> {
  const loads = emojis.map((emoji) => {
    const src = emojiArtSrc(emoji);
    if (!src) return Promise.resolve();
    const image = new Image();
    image.src = src;
    return image.decode().catch(() => {});
  });
  return Promise.race([Promise.all(loads), new Promise((resolve) => setTimeout(resolve, maxWaitMs))]);
}
