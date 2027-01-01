import { useSettingsStore } from "@/store/settings-store";

/**
 * Every sound effect in the app, synthesized with Web Audio so there are no
 * files to download. One shared AudioContext: browsers only allow a handful,
 * and each component used to open its own.
 */
type AudioContextConstructor = typeof AudioContext;

let shared: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined" || !useSettingsStore.getState().musicOn) return null;
  const Ctor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
  if (!Ctor) return null;
  shared ??= new Ctor();
  // Starts suspended until a tap, and iOS suspends it again after the app
  // has been in the background.
  if (shared.state !== "running") void shared.resume().catch(() => {});
  return shared;
}

interface Note {
  readonly frequency: number;
  /** Slides to this pitch over the note's length. */
  readonly slideTo?: number;
  readonly at?: number;
  readonly length?: number;
  readonly volume?: number;
  readonly type?: OscillatorType;
}

function play(notes: readonly Note[]) {
  const context = getContext();
  if (!context) return;
  for (const { frequency, slideTo, at = 0, length = 0.22, volume = 0.22, type = "sine" } of notes) {
    const start = context.currentTime + at;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + length + 0.03);
  }
}

/** Soft blip for any button or link. */
export const playTap = () => play([{ frequency: 520, slideTo: 760, length: 0.07, volume: 0.07 }]);
/** A card turning over. */
export const playFlip = () => play([{ frequency: 380, slideTo: 620, length: 0.1, volume: 0.1, type: "triangle" }]);
/** A balloon popping. */
export const playPop = () => play([{ frequency: 900, slideTo: 180, length: 0.09, volume: 0.25, type: "square" }]);
/** Gentle "not that one". Low and soft on purpose, so it never feels like a buzzer. */
export const playOops = () =>
  play([
    { frequency: 311, length: 0.16, volume: 0.12, type: "triangle" },
    { frequency: 247, at: 0.13, length: 0.22, volume: 0.12, type: "triangle" },
  ]);
/** Right answer: C5, E5, G5. */
export const playWin = () =>
  play([523.25, 659.25, 783.99].map((frequency, i) => ({ frequency, at: i * 0.1, length: 0.24 })));
/** Finished a whole round. */
export const playFanfare = () =>
  play(
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].map((frequency, i) => ({
      frequency,
      at: [0, 0.12, 0.24, 0.36, 0.54, 0.66][i],
      length: i === 5 ? 0.6 : 0.2,
      type: "triangle" as const,
    })),
  );
export const playNote = (frequency: number) => play([{ frequency, length: 0.35, volume: 0.28, type: "triangle" }]);
