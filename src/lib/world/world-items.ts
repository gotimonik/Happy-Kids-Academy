import type { ShopItem } from "@/lib/pet/pets";

/** Things to put on the hills. Prices run from "one quiz" to "something to save up for". */
export const WORLD_ITEMS: readonly ShopItem[] = [
  { id: "tulip", art: "🌷", name: "Tulip", price: 5 },
  { id: "mushroom", art: "🍄", name: "Mushroom", price: 5 },
  { id: "tree", art: "🌳", name: "Tree", price: 10 },
  { id: "palm", art: "🌴", name: "Palm tree", price: 10 },
  { id: "hen", art: "🐔", name: "Hen", price: 15 },
  { id: "sheep", art: "🐑", name: "Sheep", price: 15 },
  { id: "cow", art: "🐄", name: "Cow", price: 20 },
  { id: "peacock", art: "🦚", name: "Peacock", price: 20 },
  { id: "tent", art: "⛺", name: "Tent", price: 25 },
  { id: "tractor", art: "🚜", name: "Tractor", price: 25 },
  { id: "elephant", art: "🐘", name: "Elephant", price: 30 },
  { id: "fountain", art: "⛲", name: "Fountain", price: 30 },
  { id: "house", art: "🏡", name: "House", price: 40 },
  { id: "carousel", art: "🎠", name: "Carousel", price: 50 },
  { id: "wheel", art: "🎡", name: "Big wheel", price: 60 },
  { id: "castle", art: "🏰", name: "Castle", price: 80 },
];

const BY_ID = new Map(WORLD_ITEMS.map((item) => [item.id, item]));

export function getWorldItem(id: string): ShopItem | undefined {
  return BY_ID.get(id);
}

/** Enough to fill the hills without crowding them or slowing older phones. */
export const MAX_PLACED = 24;

/** Where things can stand, in percent of the hills: across from the left, and up from the bottom. */
export const WORLD_BOUNDS = { minX: 6, maxX: 94, minY: 4, maxY: 56 } as const;

export function clampToWorld(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.min(WORLD_BOUNDS.maxX, Math.max(WORLD_BOUNDS.minX, x)),
    y: Math.min(WORLD_BOUNDS.maxY, Math.max(WORLD_BOUNDS.minY, y)),
  };
}

const BIG = new Set(["tree", "palm", "house", "carousel", "wheel", "castle"]);

/** In rem. Things further up the hill are further away, so they're drawn smaller. */
export function sizeInWorld(kind: string, y: number): number {
  const depth = 1 - (y / 100) * 0.7;
  return (BIG.has(kind) ? 4.75 : 3.25) * depth;
}
