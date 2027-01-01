"use client";

import { Maximize2, RotateCw, Search, Volume2, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Emoji } from "@/components/shared/emoji";
import { FeedbackToast } from "@/components/shared/feedback-toast";
import { Button } from "@/components/ui/button";
import { GameCompleteModal } from "@/features/games/game-complete-modal";
import { trackEvent } from "@/lib/analytics/track-event";
import { playOops, playPop } from "@/lib/audio/sounds";
import { useChime } from "@/lib/audio/use-chime";
import { BODY_LAYERS, BODY_PARTS, getBodyPart, type BodyLayer, type BodyPart } from "@/lib/body/parts";
import { vibrate } from "@/lib/haptics/vibrate";
import { useTranslation } from "@/lib/i18n/use-translation";
import { shuffle } from "@/lib/quiz/utils";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { cn } from "@/lib/utils";
import { useActivityStore } from "@/store/activity-store";
import type { BodyStage } from "./body-stage";

const BodyCanvas = dynamic(() => import("./body-canvas"), { ssr: false });

const LAYER_LOOK: Record<BodyLayer, { art: string; color: string }> = {
  outside: { art: "🧒", color: "#0984E3" },
  muscles: { art: "💪", color: "#D64533" },
  bones: { art: "🦴", color: "#7A5FD0" },
  inside: { art: "🫀", color: "#D9378E" },
};
const ROUNDS = 8;
/** Meeting this many parts counts as today's lesson. */
const PARTS_FOR_A_LESSON = 8;
const MISSES_BEFORE_HINT = 2;

interface FindGame {
  readonly targets: readonly BodyPart[];
  readonly round: number;
  readonly score: number;
  readonly misses: number;
  readonly status: "looking" | "found" | "finished";
}

/** "The heart", "the lungs": names are written with a capital, but read mid-sentence here. */
const named = (part: BodyPart) => `the ${part.name.charAt(0).toLowerCase()}${part.name.slice(1)}`;

export function BodyExplorer() {
  const t = useTranslation();
  const { speak } = useSpeechSynthesis();
  const { playWinChime } = useChime();
  const [stage, setStage] = useState<BodyStage | null>(null);
  const [failed, setFailed] = useState(false);
  const [layer, setLayer] = useState<BodyLayer>("outside");
  const [chosen, setChosen] = useState<BodyPart | null>(null);
  const [met, setMet] = useState<ReadonlySet<string>>(new Set());
  const [game, setGame] = useState<FindGame | null>(null);
  const [wrong, setWrong] = useState<BodyPart | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const namesRef = useRef<HTMLDivElement>(null);

  const parts = BODY_PARTS[layer];
  const color = LAYER_LOOK[layer].color;
  const target = game?.targets[game.round];
  const metHere = parts.filter((part) => met.has(`${layer}:${part.id}`)).length;

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  // Keep the chosen name in sight in its list.
  useEffect(() => {
    const list = namesRef.current;
    const name = chosen && list?.querySelector<HTMLElement>(`[data-part="${chosen.id}"]`);
    if (!list || !name) return;
    list.scrollTo({
      left: name.offsetLeft - (list.clientWidth - name.offsetWidth) / 2,
      top: name.offsetTop - (list.clientHeight - name.offsetHeight) / 2,
      behavior: "smooth",
    });
  }, [chosen]);

  function later(run: () => void, wait: number) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(run, wait);
  }

  function meet(part: BodyPart) {
    const key = `${layer}:${part.id}`;
    if (met.has(key)) return;
    const next = new Set(met).add(key);
    setMet(next);
    if (next.size === PARTS_FOR_A_LESSON) useActivityStore.getState().recordActivity("learn", "body-3d");
  }

  function choose(part: BodyPart) {
    playPop();
    vibrate(20);
    setChosen(part);
    meet(part);
    stage?.select(part.id);
    void speak(part.doctorName ? `${part.name}. ${part.doctorName}.` : part.name);
  }

  function showWhole() {
    setChosen(null);
    stage?.select(null);
  }

  function open(next: BodyLayer) {
    if (timer.current) clearTimeout(timer.current);
    setGame(null);
    setWrong(null);
    setChosen(null);
    setLayer(next);
    stage?.show(next).catch(() => setFailed(true));
    void speak(t(`body.${next}`));
  }

  // ---- Find it! ----

  function ask(part: BodyPart | undefined) {
    if (part) void speak(`Find ${named(part)}!`);
  }

  function play() {
    const targets = shuffle(parts.filter((part) => !part.tricky)).slice(0, ROUNDS);
    setGame({ targets, round: 0, score: 0, misses: 0, status: "looking" });
    setWrong(null);
    showWhole();
    ask(targets[0]);
  }

  function stop() {
    if (timer.current) clearTimeout(timer.current);
    setGame(null);
    setWrong(null);
    showWhole();
  }

  function guess(part: BodyPart) {
    if (!game || !target || game.status !== "looking") return;
    if (part.id !== target.id) {
      const misses = game.misses + 1;
      playOops();
      vibrate(60);
      setGame({ ...game, misses });
      setWrong(part);
      void speak(`That's ${named(part)}. Find ${named(target)}!`);
      if (misses >= MISSES_BEFORE_HINT) stage?.showHint(target.id);
      later(() => setWrong(null), 1600);
      return;
    }
    const score = game.score + (game.misses === 0 ? 1 : 0);
    setWrong(null);
    setGame({ ...game, score, status: "found" });
    setChosen(part);
    meet(part);
    vibrate(30);
    playWinChime();
    stage?.select(part.id);
    stage?.jump();
    void speak(`Yes! ${part.name}!`);
    later(() => {
      const round = game.round + 1;
      showWhole();
      if (round < game.targets.length) {
        setGame({ ...game, score, round, misses: 0, status: "looking" });
        ask(game.targets[round]);
      } else {
        setGame({ ...game, score, round, misses: 0, status: "finished" });
        trackEvent("game_complete", { game_id: "body-3d", score, total_rounds: game.targets.length });
      }
    }, 2200);
  }

  function touch(id: string | null, near: ReadonlySet<string>) {
    const part = id ? getBodyPart(layer, id) : undefined;
    if (game && game.status !== "finished") {
      // Small fingers: close enough counts.
      if (target && near.has(target.id)) guess(target);
      else if (part) guess(part);
      return;
    }
    if (part) choose(part);
    else if (chosen) showWhole();
  }

  const playing = game !== null && game.status !== "finished";

  return (
    <div
      // Looking around can be left at any time; a game asks first.
      data-activity-done={playing ? undefined : true}
      className="mx-auto grid h-[calc(100dvh-7rem)] min-h-[30rem] w-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] gap-2.5 md:h-[calc(100dvh-14rem)] lg:min-h-[34rem] lg:grid-cols-[minmax(0,1fr)_21rem] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-5 lg:gap-y-3"
    >
      <div role="tablist" aria-label={t("body.layers")} className="grid grid-cols-4 gap-2 lg:gap-3">
        {BODY_LAYERS.map((entry) => (
          <button
            key={entry}
            type="button"
            role="tab"
            aria-selected={entry === layer}
            onClick={() => open(entry)}
            className={cn(
              "flex h-16 flex-col items-center justify-center rounded-2xl px-1 font-display text-sm font-bold leading-tight transition-transform active:scale-95 lg:h-14 lg:flex-row lg:gap-2 lg:text-lg",
              entry === layer ? "block-3d text-white" : "panel-3d"
            )}
            style={{ "--block": LAYER_LOOK[entry].color } as CSSProperties}
          >
            <span aria-hidden="true" className="text-3xl leading-none">
              <Emoji>{LAYER_LOOK[entry].art}</Emoji>
            </span>
            <span className="max-w-full truncate">{t(`body.${entry}`)}</span>
          </button>
        ))}
      </div>

      <div className="relative min-h-0 overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-b from-[#D9EEFF] via-[#EEF7FF] to-[#CFE8C9] shadow-lg dark:border-border dark:from-[#1B2450] dark:via-[#26336B] dark:to-[#1E3B3A] lg:row-start-2">
        {failed ? (
          <p role="alert" className="flex h-full items-center justify-center p-6 text-center text-lg font-extrabold">
            {t("body.failed")}
          </p>
        ) : (
          <>
            <BodyCanvas
              label={`${t("body.title")}. ${t("body.touch")}`}
              onReady={setStage}
              onTouch={touch}
              onFail={() => setFailed(true)}
            />
            {!stage && (
              <p
                role="status"
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-lg font-extrabold"
              >
                <span aria-hidden="true" className="animate-float text-7xl leading-none">
                  <Emoji>🧒</Emoji>
                </span>
                {t("body.loading")}
              </p>
            )}
          </>
        )}

        <span className="panel-3d pointer-events-none absolute left-2.5 top-2.5 rounded-full px-3 py-1 text-sm font-extrabold">
          <Emoji>⭐</Emoji> {playing && game ? game.score : `${metHere} / ${parts.length}`}
          <span className="sr-only">{t("body.met", { count: metHere, total: parts.length })}</span>
        </span>

        <div className="absolute right-2.5 top-2.5 flex flex-col gap-2.5">
          <StageButton label={t("body.turn")} onClick={() => stage?.turnAround()}>
            <RotateCw className="size-6" strokeWidth={2.75} aria-hidden="true" />
          </StageButton>
          <StageButton label={t("body.whole")} onClick={() => (playing ? stage?.reset() : showWhole())}>
            <Maximize2 className="size-6" strokeWidth={2.75} aria-hidden="true" />
          </StageButton>
        </div>

        {/* On phones the card sits over the picture; on wide screens it has its own place. */}
        {chosen && !playing && (
          <div className="absolute inset-x-2.5 bottom-2.5 lg:hidden">
            <PartCard key={chosen.id} part={chosen} color={color} onSpeak={speak} />
          </div>
        )}
      </div>

      <div className="flex min-h-0 min-w-0 flex-col gap-2.5 lg:row-span-2 lg:row-start-1 lg:gap-3">
        {playing && target ? (
          <div className="panel-3d flex items-center gap-3 rounded-3xl p-3 lg:flex-col lg:p-5 lg:text-center">
            <button
              type="button"
              onClick={() => ask(target)}
              aria-label={`${t("body.find")} ${target.name}`}
              className="block-3d flex size-12 shrink-0 items-center justify-center rounded-2xl text-white active:scale-90 lg:size-16"
              style={{ "--block": color } as CSSProperties}
            >
              <Volume2 className="size-6" aria-hidden="true" />
            </button>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold text-muted-foreground">
                {t("body.find")} {(game?.round ?? 0) + 1} / {game?.targets.length}
              </span>
              <span className="block font-display text-xl font-bold leading-tight lg:text-3xl">{target.name}</span>
            </span>
            <StageButton label={t("body.stop")} onClick={stop}>
              <X className="size-6" strokeWidth={3} aria-hidden="true" />
            </StageButton>
          </div>
        ) : (
          <>
            <div className="hidden lg:block">
              {chosen ? (
                <PartCard key={chosen.id} part={chosen} color={color} onSpeak={speak} />
              ) : (
                <p className="panel-3d flex min-h-32 items-center justify-center gap-3 rounded-3xl p-4 text-center font-display text-xl font-bold">
                  <span aria-hidden="true" className="animate-float text-4xl leading-none">
                    <Emoji>👆</Emoji>
                  </span>
                  {t("body.touch")}
                </p>
              )}
            </div>
            <div className="flex min-h-0 items-center gap-2.5 lg:flex-1 lg:flex-col-reverse lg:items-stretch">
              <Button type="button" accentColor="#1FA866" className="shrink-0 px-4" onClick={play} disabled={!stage}>
                <Search className="size-5" strokeWidth={3} aria-hidden="true" />
                {t("body.find")}
              </Button>
              <div
                // A new list starts from its beginning.
                key={layer}
                ref={namesRef}
                role="group"
                aria-label={t("body.names")}
                className="relative flex min-w-0 flex-1 gap-2 overflow-x-auto px-0.5 py-1.5 [scrollbar-width:none] lg:flex-wrap lg:content-start lg:rounded-3xl lg:bg-card/80 lg:p-3 lg:overflow-y-auto lg:overflow-x-hidden"
              >
                {parts.map((part) => (
                  <button
                    key={part.id}
                    type="button"
                    data-part={part.id}
                    data-own-sound
                    aria-pressed={chosen?.id === part.id}
                    disabled={!stage}
                    onClick={() => choose(part)}
                    className={cn(
                      "h-11 shrink-0 rounded-full px-4 text-base font-extrabold active:scale-95 lg:h-10 lg:px-3.5 lg:text-sm",
                      chosen?.id === part.id ? "block-3d text-white" : "panel-3d"
                    )}
                    style={{ "--block": color } as CSSProperties}
                  >
                    {part.name}
                    {met.has(`${layer}:${part.id}`) && (
                      <span aria-hidden="true" className="ml-1.5">
                        <Emoji>⭐</Emoji>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <FeedbackToast
        status={game?.status === "found" ? "correct" : wrong ? "incorrect" : null}
        message={game?.status === "found" ? `Yes! ${chosen?.name ?? ""}!` : wrong ? `That's ${named(wrong)}.` : ""}
      />
      <GameCompleteModal
        trigger={game?.status === "finished"}
        title={(game?.score ?? 0) >= ROUNDS * 0.75 ? "You know your body!" : "Well done!"}
        description={`You found ${game?.score ?? 0} of ${game?.targets.length ?? ROUNDS} the first time.`}
        onPlayAgain={play}
      />
    </div>
  );
}

function StageButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="panel-3d flex size-12 shrink-0 items-center justify-center rounded-full text-primary active:scale-90"
    >
      {children}
    </button>
  );
}

function PartCard({ part, color, onSpeak }: { part: BodyPart; color: string; onSpeak: (text: string) => void }) {
  const t = useTranslation();
  return (
    <div
      role="status"
      className="animate-card-in panel-3d flex items-center gap-3 rounded-3xl p-3 lg:flex-col lg:items-start lg:p-4"
    >
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl font-bold leading-tight lg:text-2xl" style={{ color }}>
          {part.name}
          {part.doctorName && <span className="ml-2 text-sm font-bold text-muted-foreground">{part.doctorName}</span>}
        </p>
        <p className="text-base font-bold leading-snug">{part.fact}</p>
      </div>
      <button
        type="button"
        data-own-sound
        onClick={() => onSpeak(part.fact)}
        aria-label={t("body.more")}
        className="block-3d flex h-12 w-12 shrink-0 items-center justify-center gap-2 rounded-2xl text-white active:scale-90 lg:h-11 lg:w-full lg:font-display lg:font-bold"
        style={{ "--block": color } as CSSProperties}
      >
        <Volume2 className="size-6" aria-hidden="true" />
        <span className="hidden lg:inline">{t("body.more")}</span>
      </button>
    </div>
  );
}
