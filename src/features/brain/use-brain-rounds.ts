"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics/track-event";
import { playOops, playWin } from "@/lib/audio/sounds";
import type { BrainGameDefinition } from "@/lib/brain/brain-games";
import { vibrate } from "@/lib/haptics/vibrate";
import { useBrainStore, type BrainResult } from "@/store/brain-store";

const NEXT_ROUND_MS = 1100;
const TRY_AGAIN_MS = 800;

export type RoundStatus = "playing" | "correct" | "incorrect";

export interface BrainRounds<Puzzle> {
  readonly puzzle: Puzzle;
  /** Changes with every new puzzle, including after Play Again: use it as a React `key`. */
  readonly roundKey: string;
  readonly round: number;
  readonly level: number;
  readonly status: RoundStatus;
  readonly result: BrainResult | null;
  /** The puzzle was solved. */
  readonly succeed: () => void;
  /** A wrong try: the child tries again, but this round no longer counts as first-try. */
  readonly miss: () => void;
  readonly restart: () => void;
}

/**
 * Runs one set of puzzles for any Brain Gym game: rounds, scoring, sounds,
 * and saving the result. Each game only supplies its puzzle and its board.
 * Mount it after the brain store has hydrated, and on the client only (the
 * puzzles are random).
 */
export function useBrainRounds<Puzzle>(
  game: BrainGameDefinition,
  makePuzzle: (level: number) => Puzzle,
): BrainRounds<Puzzle> {
  const recordResult = useBrainStore((state) => state.recordResult);
  // Fixed for the whole set; a level change applies to the next one.
  const [level, setLevel] = useState(() => useBrainStore.getState().levels[game.id] ?? 1);
  const [set, setSet] = useState(0);
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState(() => makePuzzle(level));
  const [status, setStatus] = useState<RoundStatus>("playing");
  const [result, setResult] = useState<BrainResult | null>(null);
  const scoreRef = useRef(0);
  const missedRef = useRef(false);
  const solvedRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const later = useCallback((action: () => void, ms: number) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(action, ms);
  }, []);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const succeed = useCallback(() => {
    if (solvedRef.current) return;
    solvedRef.current = true;
    if (!missedRef.current) scoreRef.current += 1;
    setStatus("correct");
    playWin();
    vibrate(30);
    later(() => {
      if (round + 1 >= game.rounds) {
        setResult(recordResult(game.id, scoreRef.current, game.rounds));
        trackEvent("game_complete", { game_id: `brain-${game.id}`, level, score: scoreRef.current });
        return;
      }
      solvedRef.current = false;
      missedRef.current = false;
      setRound(round + 1);
      setPuzzle(makePuzzle(level));
      setStatus("playing");
    }, NEXT_ROUND_MS);
  }, [round, game, level, later, makePuzzle, recordResult]);

  const miss = useCallback(() => {
    if (solvedRef.current) return;
    missedRef.current = true;
    setStatus("incorrect");
    playOops();
    vibrate(60);
    later(() => setStatus("playing"), TRY_AGAIN_MS);
  }, [later]);

  const restart = useCallback(() => {
    const newLevel = useBrainStore.getState().levels[game.id] ?? 1;
    scoreRef.current = 0;
    missedRef.current = false;
    solvedRef.current = false;
    setLevel(newLevel);
    setSet((n) => n + 1);
    setRound(0);
    setPuzzle(makePuzzle(newLevel));
    setStatus("playing");
    setResult(null);
  }, [game.id, makePuzzle]);

  return { puzzle, roundKey: `${set}-${round}`, round, level, status, result, succeed, miss, restart };
}
