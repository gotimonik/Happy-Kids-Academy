import type { GameDefinition } from "@/types/game";

const PALETTE = ["#6C5CE7", "#E5533D", "#1FA866", "#E8870E", "#0984E3", "#D9378E", "#00959B"] as const;

function color(index: number): string {
  return PALETTE[index % PALETTE.length] ?? "#6C5CE7";
}

/** All game tiles. The first 16 match the Android app's Games hub order; new web-only tiles are appended. */
export const GAME_REGISTRY: readonly GameDefinition[] = [
  { id: "memory", title: "Memory", icon: "🧠", color: color(0), description: "Flip and match pairs", href: "/games/memory" },
  { id: "balloon-pop", title: "Balloon Pop", icon: "🎈", color: color(1), description: "Pop the correct letter", href: "/games/balloon-pop" },
  { id: "drag-and-drop", title: "Sorting", icon: "🧺", color: color(2), description: "Sort items into buckets", href: "/games/drag-and-drop" },
  { id: "puzzle", title: "Number Order", icon: "🧩", color: color(3), description: "Put the sequence in order", href: "/games/puzzle" },
  { id: "find-correct-answer", title: "Quick Quiz", icon: "🎯", color: color(4), description: "Mixed questions, quick-fire", href: "/quiz" },
  { id: "matching", title: "Matching", icon: "🧦", color: color(5), description: "Match pairs across categories", href: "/games/matching" },
  { id: "coloring", title: "Coloring", icon: "🎨", color: color(6), description: "Fill a picture with color", href: "/games/coloring" },
  { id: "drawing", title: "Drawing", icon: "✏️", color: color(7), description: "Free-draw on a blank canvas", href: "/games/drawing" },
  { id: "tracing-letters", title: "Trace Letters", icon: "🔤", color: color(8), description: "Trace A to Z", href: "/learn/alphabet/practice" },
  { id: "tracing-numbers", title: "Trace Numbers", icon: "🔢", color: color(9), description: "Trace 1 to 100", href: "/learn/numbers/practice" },
  { id: "missing-number", title: "Missing Number", icon: "❓", color: color(10), description: "Fill the missing number", href: "/games/missing-number" },
  { id: "odd-or-even", title: "Odd or Even", icon: "⚖️", color: color(11), description: "Is it odd or even?", href: "/games/odd-or-even" },
  { id: "times-tables", title: "Times Tables", icon: "2×2", color: color(12), description: "Practice multiplication", href: "/games/times-tables" },
  { id: "math-lab", title: "Math Stories", icon: "🧮", color: color(13), description: "Watch balls explain each sum", href: "/games/math-lab" },
  { id: "word-builder", title: "Word Builder", icon: "🧱", color: color(14), description: "Which word starts with...?", href: "/games/word-builder" },
  { id: "patterns", title: "Patterns", icon: "🚂", color: color(15), description: "Complete the pattern", href: "/games/patterns" },
  { id: "speed-round", title: "Speed Round", icon: "⏱️", color: color(16), description: "Beat the 60-second clock", href: "/games/speed-round" },
  { id: "simon-pattern", title: "Color Memory", icon: "🎹", color: color(17), description: "Watch and repeat the pattern", href: "/games/simon-pattern" },
  { id: "sound-safari", title: "Sound Safari", icon: "🦁", color: color(18), description: "Listen and find the animal", href: "/games/sound-safari" },
  { id: "living-world", title: "Living World", icon: "🌦️", color: color(19), description: "Change day, night & weather — watch animals react", href: "/games/living-world" },
  { id: "body-3d", title: "My 3D Body", icon: "🦴", color: color(20), description: "Touch a 3D body and hear every part", href: "/games/body-3d" },
];
