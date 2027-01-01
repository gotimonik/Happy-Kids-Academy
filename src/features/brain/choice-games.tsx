"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { BrainGameDefinition } from "@/lib/brain/brain-games";
import {
  makeMissing,
  makeOddOneOut,
  makePattern,
  makeShadow,
  type MissingPuzzle,
} from "@/lib/brain/puzzles";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";
import { BrainBoard } from "./brain-board";
import { PictureTile } from "./picture-tile";
import { useBrainRounds, type BrainRounds } from "./use-brain-rounds";

/** Remembers the last tile tapped this round, so only that one shows as right or wrong. */
function useTapped<T>(rounds: BrainRounds<unknown>) {
  const [tapped, setTapped] = useState<{ round: string; value: T } | null>(null);
  return {
    tap(value: T, isRight: boolean) {
      if (rounds.status !== "playing") return;
      setTapped({ round: rounds.roundKey, value });
      if (isRight) rounds.succeed();
      else rounds.miss();
    },
    markFor(value: T) {
      const isTapped = tapped?.round === rounds.roundKey && tapped.value === value;
      return isTapped && rounds.status !== "playing" ? rounds.status : null;
    },
  };
}

export function OddOneOut({ game }: { game: BrainGameDefinition }) {
  const rounds = useBrainRounds(game, makeOddOneOut);
  const { tiles, oddIndex } = rounds.puzzle;
  const { tap, markFor } = useTapped<number>(rounds);
  const columns = tiles.length <= 4 ? 2 : tiles.length <= 9 ? 3 : 4;

  return (
    <BrainBoard game={game} rounds={rounds}>
      <div
        key={rounds.roundKey}
        className="animate-pop grid gap-3"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {tiles.map((picture, index) => (
          <PictureTile
            key={index}
            label={picture}
            mark={markFor(index)}
            onSelect={() => tap(index, index === oddIndex)}
            className={columns === 2 ? "text-8xl" : columns === 3 ? "text-6xl" : "text-5xl"}
          >
            {picture}
          </PictureTile>
        ))}
      </div>
    </BrainBoard>
  );
}

function PictureShelf({ pictures }: { pictures: readonly string[] }) {
  return (
    <div className="flex min-h-52 flex-wrap content-center items-center justify-center gap-x-4 gap-y-3 rounded-[2rem] bg-card p-4 text-6xl leading-none">
      {pictures.map((picture) => (
        <span key={picture} className="animate-pop">
          {picture}
        </span>
      ))}
    </div>
  );
}

function MissingRound({ puzzle, rounds, color }: { puzzle: MissingPuzzle; rounds: BrainRounds<unknown>; color: string }) {
  const t = useTranslation();
  const [looking, setLooking] = useState(true);
  const { tap, markFor } = useTapped<string>(rounds);

  useEffect(() => {
    if (!looking) return;
    const timer = setTimeout(() => setLooking(false), puzzle.lookMs);
    return () => clearTimeout(timer);
  }, [looking, puzzle.lookMs]);

  if (looking) {
    return (
      <>
        <PictureShelf pictures={puzzle.shown} />
        {/* A draining bar instead of a countdown number: no reading needed. */}
        <div className="h-4 overflow-hidden rounded-full bg-card" aria-hidden="true">
          <div
            className="h-full origin-left rounded-full"
            style={{ backgroundColor: color, animation: `drain ${puzzle.lookMs}ms linear forwards` }}
          />
        </div>
        <Button type="button" size="kid" accentColor={color} onClick={() => setLooking(false)}>
          {t("brain.ready")}
        </Button>
      </>
    );
  }

  return (
    <>
      <PictureShelf pictures={puzzle.remaining} />
      <div className="grid grid-cols-3 gap-3">
        {puzzle.options.map((picture) => (
          <PictureTile
            key={picture}
            label={picture}
            mark={markFor(picture)}
            onSelect={() => tap(picture, picture === puzzle.answer)}
            className="text-6xl"
          >
            {picture}
          </PictureTile>
        ))}
      </div>
      <Button
        type="button"
        size="lg"
        variant="outline"
        disabled={rounds.status !== "playing"}
        onClick={() => setLooking(true)}
      >
        👀 {t("brain.lookAgain")}
      </Button>
    </>
  );
}

export function WhatsMissing({ game }: { game: BrainGameDefinition }) {
  const rounds = useBrainRounds(game, makeMissing);
  return (
    <BrainBoard game={game} rounds={rounds}>
      <MissingRound key={rounds.roundKey} puzzle={rounds.puzzle} rounds={rounds} color={game.color} />
    </BrainBoard>
  );
}

export function ShadowMatch({ game }: { game: BrainGameDefinition }) {
  const rounds = useBrainRounds(game, makeShadow);
  const { picture, options } = rounds.puzzle;
  const { tap, markFor } = useTapped<string>(rounds);
  const columns = options.length === 4 ? 2 : 3;

  return (
    <BrainBoard game={game} rounds={rounds}>
      <div key={rounds.roundKey} className="animate-pop flex flex-col gap-4">
        <div className="flex h-40 items-center justify-center rounded-[2rem] bg-card text-[6.5rem] leading-none">{picture}</div>
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {options.map((option, index) => (
            <PictureTile
              key={option}
              label={`Shadow ${index + 1}`}
              mark={markFor(option)}
              onSelect={() => tap(option, option === picture)}
              // Always a light tile: a black shadow would vanish in dark mode.
              className={cn("bg-[#EEF4FF]", columns === 2 ? "aspect-[4/3] text-7xl" : "text-6xl")}
            >
              {/* The shadow becomes the real picture once it's found. */}
              <span className={cn("transition-[filter] duration-300", markFor(option) !== "correct" && "opacity-80 brightness-0")}>
                {option}
              </span>
            </PictureTile>
          ))}
        </div>
      </div>
    </BrainBoard>
  );
}

export function WhatComesNext({ game }: { game: BrainGameDefinition }) {
  const rounds = useBrainRounds(game, makePattern);
  const { sequence, answer, options } = rounds.puzzle;
  const { tap, markFor } = useTapped<string>(rounds);
  const solved = rounds.status === "correct";

  return (
    <BrainBoard game={game} rounds={rounds}>
      <div key={rounds.roundKey} className="animate-pop flex flex-col gap-5">
        <div className="flex min-h-44 flex-wrap content-center items-center justify-center gap-2 rounded-[2rem] bg-card p-4">
          {sequence.map((picture, index) => (
            <span
              key={index}
              className={cn(
                "flex size-14 items-center justify-center text-5xl leading-none",
                picture === null && "size-16 rounded-2xl border-4 border-dashed font-display font-extrabold",
                picture === null && solved && "animate-pop border-solid",
              )}
              style={picture === null ? { borderColor: game.color, color: game.color } : undefined}
            >
              {picture ?? (solved ? answer : "?")}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {options.map((option) => (
            <PictureTile
              key={option}
              label={option}
              mark={markFor(option)}
              onSelect={() => tap(option, option === answer)}
              className="text-6xl"
            >
              {option}
            </PictureTile>
          ))}
        </div>
      </div>
    </BrainBoard>
  );
}
