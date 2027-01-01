"use client";

import { useCallback, useEffect, useState } from "react";
import { alphabetCategory } from "@/data/categories/alphabet";
import { fruitsCategory } from "@/data/categories/fruits";
import { numbersCategory } from "@/data/categories/numbers";
import { shapesCategory } from "@/data/categories/shapes";
import { playOops } from "@/lib/audio/sounds";
import { useActivityStore } from "@/store/activity-store";
import { useChime } from "@/lib/audio/use-chime";
import { vibrate } from "@/lib/haptics/vibrate";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { shuffle } from "@/lib/quiz/utils";
import type { LearningItem } from "@/types/item";

type MatchMode = "letter" | "number" | "shape" | "fruit";

const MODES: readonly { mode: MatchMode; title: string; category: typeof alphabetCategory }[] = [
  { mode: "letter", title: "Match the letters", category: alphabetCategory },
  { mode: "number", title: "Match the numbers", category: numbersCategory },
  { mode: "shape", title: "Match the shapes", category: shapesCategory },
  { mode: "fruit", title: "Match the fruits", category: fruitsCategory },
];

const COUNTABLE_MAX = 9;

/** The glyph shown on the left-hand tile for a given mode — mirrors `leftValueFor` below. */
function leftGlyph(mode: MatchMode, item: LearningItem): string {
  if (mode === "letter" || mode === "number" || mode === "shape") return item.symbol ?? item.icon ?? "";
  return item.icon ?? "";
}

function pickRound() {
  const config = MODES[Math.floor(Math.random() * MODES.length)] ?? MODES[0]!;
  // Some categories (Fruits, in particular) reuse the same emoji for
  // several items (Apple/Pomegranate, Lemon/Lime, ...). If a round drew two
  // of those, their left-hand tiles would be visually identical, making one
  // pairing a coin flip instead of a real match — so rounds only draw items
  // whose displayed glyph is unique among the three.
  const seenGlyphs = new Set<string>();
  // Numbers are matched by counting, so only ones small enough to count.
  const pool = config.mode === "number" ? config.category.items.slice(0, COUNTABLE_MAX) : config.category.items;
  const uniqueItems = shuffle(pool).filter((item) => {
    const glyph = leftGlyph(config.mode, item);
    if (seenGlyphs.has(glyph)) return false;
    seenGlyphs.add(glyph);
    return true;
  });
  const items = uniqueItems.slice(0, 3) as LearningItem[];
  return {
    mode: config.mode,
    title: config.title,
    items,
    rightOrder: shuffle([0, 1, 2]),
  };
}

function initialRound(): ReturnType<typeof pickRound> {
  const config = MODES[0]!;
  return {
    mode: config.mode,
    title: config.title,
    items: config.category.items.slice(0, 3) as LearningItem[],
    rightOrder: [0, 1, 2],
  };
}

export function leftValueFor(mode: MatchMode, item: LearningItem): string {
  return leftGlyph(mode, item);
}

/** The illustration to show instead of `leftValueFor`'s text glyph, for items with no real emoji (Fruit mode only). */
export function leftImageFor(mode: MatchMode, item: LearningItem): string | undefined {
  return mode === "fruit" ? item.image : undefined;
}

export function rightValueFor(mode: MatchMode, item: LearningItem): string {
  if (mode === "letter") return `${item.icon ?? ""}  ${item.label}`;
  if (mode === "number") return "🍎".repeat(Number(item.symbol) || 0);
  return item.label;
}

export function useMatchingGame() {
  const [round, setRound] = useState(initialRound);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<boolean[]>([false, false, false]);
  const [feedback, setFeedback] = useState<{ status: "correct" | "incorrect"; message: string } | null>(
    null,
  );

  // The message clears itself; it used to stay on screen for the rest of the game.
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 1600);
    return () => clearTimeout(timer);
  }, [feedback]);

  const { playWinChime } = useChime();
  const { speak } = useSpeechSynthesis();

  useEffect(() => {
    // Randomized first round is chosen post-mount, not during the initial render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRound(pickRound());
  }, []);

  const nextRound = useCallback(() => {
    setRound(pickRound());
    setSelectedLeft(null);
    setMatched([false, false, false]);
    setFeedback(null);
  }, []);

  const selectLeft = useCallback((index: number) => {
    if (matched[index]) return;
    setSelectedLeft(index);
    const item = round.items[index];
    // Fruit and shape names are the answer, so only letters and numbers are read out.
    if (item && (round.mode === "letter" || round.mode === "number")) void speak(item.symbol ?? "");
  }, [matched, round, speak]);

  const selectRight = useCallback(
    (rightPosition: number) => {
      const targetIndex = round.rightOrder[rightPosition];
      if (targetIndex === undefined || matched[targetIndex]) return;

      if (selectedLeft === null) {
        setFeedback({ status: "incorrect", message: "Tap a picture on the left first" });
        return;
      }

      if (targetIndex === selectedLeft) {
        const nextMatched = [...matched];
        nextMatched[selectedLeft] = true;
        setMatched(nextMatched);
        setSelectedLeft(null);
        vibrate(30);
        playWinChime();
        const allDone = nextMatched.every(Boolean);
        if (allDone) {
          setFeedback({ status: "correct", message: "All matched! Wonderful!" });
          speak("All matched! Wonderful!");
          useActivityStore.getState().recordActivity("play", "matching");
        } else {
          setFeedback({ status: "correct", message: "Great match!" });
        }
      } else {
        playOops();
        vibrate(60);
        setFeedback({ status: "incorrect", message: "Good try! Pick another one." });
      }
    },
    [round, selectedLeft, matched, playWinChime, speak],
  );

  const allMatched = matched.every(Boolean);

  return {
    mode: round.mode,
    title: round.title,
    items: round.items,
    rightOrder: round.rightOrder,
    selectedLeft,
    matched,
    feedback,
    allMatched,
    selectLeft,
    selectRight,
    nextRound,
  };
}
