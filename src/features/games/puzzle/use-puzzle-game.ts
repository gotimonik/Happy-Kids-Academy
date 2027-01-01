"use client";

import { useCallback, useEffect, useState } from "react";
import { playNote, playOops } from "@/lib/audio/sounds";
import { useChime } from "@/lib/audio/use-chime";
import { vibrate } from "@/lib/haptics/vibrate";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { shuffle } from "@/lib/quiz/utils";

const TILE_COUNT = 6;

function orderedTiles(): number[] {
  return Array.from({ length: TILE_COUNT }, (_, i) => i + 1);
}

export function usePuzzleGame() {
  const [tiles, setTiles] = useState<number[]>(orderedTiles);
  const [next, setNext] = useState(1);
  const [wrongTile, setWrongTile] = useState<number | null>(null);
  const { playWinChime } = useChime();
  const { speak } = useSpeechSynthesis();

  useEffect(() => {
    // Shuffled order depends on `Math.random()`, so it's set post-mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTiles(shuffle(orderedTiles()));
  }, []);

  const reset = useCallback(() => {
    setTiles(shuffle(orderedTiles()));
    setNext(1);
    setWrongTile(null);
  }, []);

  const select = useCallback(
    (value: number) => {
      if (value === next) {
        vibrate(25);
        // Each number plays a higher note, so counting up sounds like a tune.
        playNote(262 * 2 ** ([0, 2, 4, 5, 7, 9][value - 1]! / 12));
        void speak(String(value));
        if (next === TILE_COUNT) playWinChime();
        setNext((n) => n + 1);
      } else {
        setWrongTile(value);
        playOops();
        vibrate(60);
        setTimeout(() => setWrongTile(null), 500);
      }
    },
    [next, playWinChime, speak],
  );

  const isComplete = next > TILE_COUNT;

  return { tiles, next, wrongTile, isComplete, select, reset };
}
