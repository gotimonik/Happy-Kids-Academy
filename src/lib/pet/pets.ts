/** Everything about the pet buddy that isn't saved: kinds, food, outfits, and how it grows. */

export interface PetKind {
  readonly id: string;
  readonly art: string;
  readonly suggestedNames: readonly string[];
  /** Where a hat sits, as a fraction of the pet's size: across from the left, and down from the top. */
  readonly hat: { readonly x: number; readonly y: number };
  readonly color: string;
}

export const PET_KINDS: readonly PetKind[] = [
  { id: "dog", art: "🐶", suggestedNames: ["Buddy", "Biscuit", "Sheru"], hat: { x: 0.5, y: 0.06 }, color: "#E8740C" },
  { id: "cat", art: "🐱", suggestedNames: ["Mimi", "Ginger", "Billi"], hat: { x: 0.5, y: 0.14 }, color: "#E8A10C" },
  { id: "rabbit", art: "🐰", suggestedNames: ["Hoppy", "Snowy", "Chiku"], hat: { x: 0.5, y: 0.3 }, color: "#8E7BD6" },
  { id: "panda", art: "🐼", suggestedNames: ["Bamboo", "Momo", "Golu"], hat: { x: 0.5, y: 0.06 }, color: "#1FA866" },
  { id: "chick", art: "🐥", suggestedNames: ["Sunny", "Pip", "Chinu"], hat: { x: 0.5, y: 0 }, color: "#F0A500" },
  { id: "fox", art: "🦊", suggestedNames: ["Rusty", "Foxy", "Laalu"], hat: { x: 0.5, y: 0.14 }, color: "#E5533D" },
  { id: "unicorn", art: "🦄", suggestedNames: ["Sparkle", "Star", "Pari"], hat: { x: 0.6, y: 0.1 }, color: "#D9378E" },
  { id: "dragon", art: "🐲", suggestedNames: ["Flame", "Zigzag", "Dino"], hat: { x: 0.5, y: 0.06 }, color: "#00878D" },
  { id: "frog", art: "🐸", suggestedNames: ["Jumpy", "Lily", "Medhak"], hat: { x: 0.5, y: 0.08 }, color: "#3E9B3A" },
];

export function getPetKind(id: string): PetKind {
  return PET_KINDS.find((kind) => kind.id === id) ?? (PET_KINDS[0] as PetKind);
}

export interface ShopItem {
  readonly id: string;
  readonly art: string;
  readonly name: string;
  readonly price: number;
}

export const FOODS: readonly ShopItem[] = [
  { id: "apple", art: "🍎", name: "Apple", price: 2 },
  { id: "carrot", art: "🥕", name: "Carrot", price: 2 },
  { id: "banana", art: "🍌", name: "Banana", price: 2 },
  { id: "strawberry", art: "🍓", name: "Strawberry", price: 3 },
  { id: "cheese", art: "🧀", name: "Cheese", price: 3 },
  { id: "milk", art: "🥛", name: "Milk", price: 3 },
  { id: "cookie", art: "🍪", name: "Cookie", price: 4 },
  { id: "cake", art: "🍰", name: "Cake", price: 6 },
];

export const OUTFITS: readonly ShopItem[] = [
  { id: "bow", art: "🎀", name: "Bow", price: 15 },
  { id: "flower", art: "🌸", name: "Flower", price: 15 },
  { id: "cap", art: "🧢", name: "Cap", price: 25 },
  { id: "sunhat", art: "👒", name: "Sun hat", price: 30 },
  { id: "tophat", art: "🎩", name: "Top hat", price: 40 },
  { id: "helmet", art: "⛑️", name: "Helmet", price: 40 },
  { id: "graduate", art: "🎓", name: "Graduation cap", price: 60 },
  { id: "crown", art: "👑", name: "Crown", price: 80 },
];

export interface PetStage {
  readonly name: string;
  /** Growth points needed to reach it. */
  readonly from: number;
  /** Size on the pet's own page, relative to fully grown. */
  readonly scale: number;
}

export const PET_STAGES: readonly PetStage[] = [
  { name: "Baby", from: 0, scale: 0.68 },
  { name: "Little", from: 10, scale: 0.78 },
  { name: "Big", from: 30, scale: 0.89 },
  { name: "Superstar", from: 70, scale: 1 },
];

/** Finishing something counts for three, a meal for one: learning is what really makes it grow. */
export function growthPoints(activitiesSinceAdoption: number, meals: number): number {
  return activitiesSinceAdoption * 3 + meals;
}

export function petStage(points: number): { stage: PetStage; next: PetStage | null; progress: number } {
  const index = PET_STAGES.reduce((best, stage, i) => (points >= stage.from ? i : best), 0);
  const stage = PET_STAGES[index] as PetStage;
  const next = PET_STAGES[index + 1] ?? null;
  return { stage, next, progress: next ? (points - stage.from) / (next.from - stage.from) : 1 };
}

/** Pets nap from 8 in the evening until 6 in the morning. */
export function isPetBedtime(now: Date = new Date()): boolean {
  const hour = now.getHours();
  return hour >= 20 || hour < 6;
}

const HELLO = ["Hi! Let's play!", "Yay, you're here!", "I was hoping to see you!", "What shall we learn today?"];
const TAPPED = ["That tickles!", "Hee hee!", "You're my best friend!", "Let's learn something new!", "Wheee!"];
const YUM = ["Yum yum!", "So tasty! Thank you!", "Mmm, delicious!"];
const DRESSED = ["I love it!", "Do I look fancy?", "Wow, look at me!"];

/** The pet is always pleased to see the child. It never goes hungry, sad, or sick, however long they've been away. */
export const PET_LINES = { hello: HELLO, tapped: TAPPED, yum: YUM, dressed: DRESSED } as const;

export function randomLine(kind: keyof typeof PET_LINES): string {
  const lines = PET_LINES[kind];
  return lines[Math.floor(Math.random() * lines.length)] as string;
}
