/**
 * Our own pictures, for things with no emoji that really shows them. Write
 * the name between colons anywhere an emoji can go, e.g. `:yak:`, and
 * `<Emoji>` draws it. Never use a look-alike emoji instead: children learn
 * the name from the picture.
 */
const DRAWN = [
  "alpaca",
  "antelope",
  "arrow",
  "back",
  "body",
  "chariot",
  "cheetah",
  "chest",
  "chimpanzee",
  "damru",
  "dhol",
  "elbow",
  "forest",
  "fruit-bowl",
  "green-beans",
  "hair",
  "handcart",
  "havan",
  "heel",
  "hexagon",
  "hyena",
  "jackal",
  "jug",
  "knee",
  "mole",
  "mongoose",
  "mortar",
  "mushroom",
  "neck",
  "pigeon",
  "porcupine",
  "pumpkin",
  "reindeer",
  "shoulder",
  "sparrow",
  "spinach",
  "submarine",
  "sugarcane",
  "tamarind",
  "toe",
  "waterfall",
  "xylophone",
  "yak",
] as const;

const PICTURES: ReadonlyMap<string, string> = new Map([
  ...DRAWN.map((name) => [name, `/images/pictures/${name}.svg`] as const),
  ["pomegranate", "/images/produce/pomegranate.svg"],
]);

/** Path to one of our own pictures, or `null` if `token` isn't the name of one. */
export function pictureSrc(token: string): string | null {
  return token.startsWith(":") ? (PICTURES.get(token.slice(1, -1)) ?? null) : null;
}
