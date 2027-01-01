export interface Sticker {
  /** The emoji doubles as the sticker's id. */
  readonly art: string;
  readonly name: string;
}

export interface StickerAlbum {
  readonly id: string;
  readonly title: string;
  readonly color: string;
  readonly stickers: readonly Sticker[];
}

function album(id: string, title: string, color: string, entries: readonly (readonly [string, string])[]): StickerAlbum {
  return { id, title, color, stickers: entries.map(([art, name]) => ({ art, name })) };
}

export const STICKER_ALBUMS: readonly StickerAlbum[] = [
  album("space", "Space", "#5B4FD0", [
    ["🚀", "Rocket"], ["🌍", "Earth"], ["🪐", "Saturn"], ["👽", "Alien"], ["🛸", "Flying saucer"], ["🧑‍🚀", "Astronaut"],
    ["🌙", "Moon"], ["☄️", "Comet"], ["🛰️", "Satellite"], ["🔭", "Telescope"], ["🌟", "Star"], ["👾", "Space monster"],
  ]),
  album("sea", "Under the Sea", "#0984E3", [
    ["🐙", "Octopus"], ["🐬", "Dolphin"], ["🐳", "Whale"], ["🦈", "Shark"], ["🦀", "Crab"], ["🐠", "Fish"],
    ["🐡", "Pufferfish"], ["🐢", "Turtle"], ["🦑", "Squid"], ["🐚", "Shell"], ["🦭", "Seal"], ["⚓", "Anchor"],
  ]),
  album("animals", "Animal Friends", "#1FA866", [
    ["🦁", "Lion"], ["🐘", "Elephant"], ["🦒", "Giraffe"], ["🦓", "Zebra"], ["🐨", "Koala"], ["🦘", "Kangaroo"],
    ["🦉", "Owl"], ["🦚", "Peacock"], ["🐧", "Penguin"], ["🦋", "Butterfly"], ["🐞", "Ladybug"], ["🐝", "Bee"],
  ]),
  album("vehicles", "Things That Go", "#E5533D", [
    ["🚂", "Train"], ["🚒", "Fire engine"], ["🚜", "Tractor"], ["🚁", "Helicopter"], ["✈️", "Aeroplane"], ["⛵", "Sailboat"],
    ["🚌", "Bus"], ["🏍️", "Motorbike"], ["🛺", "Auto rickshaw"], ["🚑", "Ambulance"], ["🚲", "Bicycle"], ["🚢", "Ship"],
  ]),
  album("treats", "Yummy Treats", "#D9378E", [
    ["🍦", "Ice cream"], ["🍩", "Doughnut"], ["🧁", "Cupcake"], ["🍭", "Lollipop"], ["🍕", "Pizza"], ["🍿", "Popcorn"],
    ["🍉", "Watermelon"], ["🍓", "Strawberry"], ["🍍", "Pineapple"], ["🥨", "Pretzel"], ["🍪", "Cookie"], ["🍇", "Grapes"],
  ]),
  album("garden", "Magic Garden", "#8E4FD6", [
    ["🌻", "Sunflower"], ["🌷", "Tulip"], ["🌹", "Rose"], ["🌈", "Rainbow"], ["🍄", "Mushroom"], ["🌵", "Cactus"],
    ["🐌", "Snail"], ["🐛", "Caterpillar"], ["🍀", "Lucky clover"], ["🏰", "Castle"], ["🧸", "Teddy bear"], ["🪄", "Magic wand"],
  ]),
];

const ALL_STICKERS: readonly Sticker[] = STICKER_ALBUMS.flatMap((entry) => entry.stickers);

/**
 * The sticker for the next box: always one the child doesn't have, so there
 * are no duplicates and nothing to gamble on. This week's theme stickers come
 * first, while they're around. `null` once the book is full.
 */
export function nextSticker(owned: readonly string[], themeStickers: readonly Sticker[] = []): Sticker | null {
  const themed = themeStickers.find((sticker) => !owned.includes(sticker.art));
  if (themed) return themed;
  const missing = ALL_STICKERS.filter((sticker) => !owned.includes(sticker.art));
  return missing[Math.floor(Math.random() * missing.length)] ?? null;
}
