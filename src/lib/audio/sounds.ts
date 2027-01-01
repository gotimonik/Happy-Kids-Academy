import { useSettingsStore } from "@/store/settings-store";

/**
 * Every sound effect in the app, made with Web Audio so there are no files
 * to download. Notes are built from several overtones, like a real wooden
 * xylophone or a little bell, with a touch of room echo. One shared
 * AudioContext: browsers only allow a handful.
 */
type AudioContextConstructor = typeof AudioContext;

interface Studio {
  readonly context: BaseAudioContext;
  /** Everything is played into this. */
  readonly input: GainNode;
}

interface Overtone {
  /** Times the note's own pitch. */
  readonly ratio: number;
  readonly volume: number;
  /** Part of the note's length it rings for: high overtones die away first. */
  readonly ring: number;
}

const INSTRUMENTS = {
  /** Warm and woody, for anything heard often. */
  xylophone: [
    { ratio: 1, volume: 1, ring: 1 },
    { ratio: 3.98, volume: 0.22, ring: 0.3 },
    { ratio: 10.1, volume: 0.06, ring: 0.1 },
  ],
  /** Bright and sparkly, for rewards. */
  bell: [
    { ratio: 1, volume: 0.8, ring: 1 },
    { ratio: 2.005, volume: 0.35, ring: 0.7 },
    { ratio: 3.01, volume: 0.18, ring: 0.45 },
    { ratio: 5.4, volume: 0.08, ring: 0.2 },
  ],
} as const satisfies Record<string, readonly Overtone[]>;

interface Note {
  readonly pitch: number;
  readonly at?: number;
  readonly length?: number;
  readonly volume?: number;
  readonly instrument?: keyof typeof INSTRUMENTS;
}

/** A short burst of fading noise, used as the echo of a small, friendly room. */
function roomEcho(context: BaseAudioContext): AudioBuffer {
  const length = Math.floor(context.sampleRate * 0.9);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < length; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3.2;
  }
  return buffer;
}

/** Wires up input → a little echo → a limiter, so sounds that overlap never crackle. */
export function buildStudio(context: BaseAudioContext): Studio {
  const input = context.createGain();
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.15;
  const echo = context.createConvolver();
  echo.buffer = roomEcho(context);
  const echoVolume = context.createGain();
  echoVolume.gain.value = 0.16;
  input.connect(limiter);
  input.connect(echo).connect(echoVolume).connect(limiter);
  limiter.connect(context.destination);
  return { context, input };
}

function playNotes({ context, input }: Studio, notes: readonly Note[]) {
  for (const { pitch, at = 0, length = 0.45, volume = 0.24, instrument = "xylophone" } of notes) {
    const start = context.currentTime + at;
    for (const overtone of INSTRUMENTS[instrument]) {
      const end = start + Math.max(0.04, length * overtone.ring);
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = pitch * overtone.ratio;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume * overtone.volume, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(gain).connect(input);
      oscillator.start(start);
      oscillator.stop(end + 0.02);
    }
  }
}

/** A tone that slides, for plops and pops. */
function playSlide({ context, input }: Studio, from: number, to: number, length: number, volume: number) {
  const start = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(input);
  oscillator.start(start);
  oscillator.stop(start + length + 0.02);
}

/** A puff of air: noise through a filter that sweeps from one pitch to another. */
function playWhoosh({ context, input }: Studio, from: number, to: number, length: number, volume: number) {
  const start = context.currentTime;
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.1;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + length);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + length * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  noise.connect(filter).connect(gain).connect(input);
  noise.start(start);
}

const C4 = 261.63;
const G4 = 392;
const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const C6 = 1046.5;
const E6 = 1318.51;

/** What each sound is made of. Kept apart from playing it, so it can also be rendered and measured. */
export const SOUND_RECIPES = {
  tap: (studio: Studio) => playNotes(studio, [{ pitch: 784, length: 0.13, volume: 0.17 }]),
  flip: (studio: Studio) => playWhoosh(studio, 700, 2600, 0.16, 0.7),
  pop: (studio: Studio) => {
    playWhoosh(studio, 2400, 500, 0.07, 1.3);
    playSlide(studio, 620, 110, 0.13, 0.75);
  },
  /** Low, soft and short on purpose, so it never feels like a buzzer. */
  oops: (studio: Studio) =>
    playNotes(studio, [
      { pitch: 311.13, length: 0.3, volume: 0.2 },
      { pitch: C4, at: 0.15, length: 0.4, volume: 0.2 },
    ]),
  coin: (studio: Studio) =>
    playNotes(studio, [
      { pitch: 987.77, length: 0.12, volume: 0.13, instrument: "bell" },
      { pitch: E6, at: 0.07, length: 0.5, volume: 0.15, instrument: "bell" },
    ]),
  win: (studio: Studio) =>
    playNotes(
      studio,
      [C5, E5, G5, C6].map((pitch, i) => ({ pitch, at: i * 0.085, length: i === 3 ? 0.8 : 0.4, volume: 0.2 })),
    ),
  fanfare: (studio: Studio) =>
    playNotes(studio, [
      ...[G4, C5, E5, G5].map((pitch, i) => ({ pitch, at: i * 0.11, length: 0.4, volume: 0.18 })),
      // Everything lands together on one big, happy chord, then sparkles.
      ...[C4, G4, C5, E5, G5].map((pitch) => ({ pitch, at: 0.5, length: 1.4, volume: 0.11 })),
      { pitch: C6, at: 0.5, length: 1.5, volume: 0.13, instrument: "bell" as const },
      ...[E6, 1567.98, 2093].map((pitch, i) => ({
        pitch,
        at: 0.72 + i * 0.09,
        length: 0.7,
        volume: 0.06,
        instrument: "bell" as const,
      })),
    ]),
} as const;

let studio: (Studio & { readonly context: AudioContext }) | null = null;

function getStudio(): Studio | null {
  if (typeof window === "undefined" || !useSettingsStore.getState().musicOn) return null;
  if (!studio) {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
    if (!Ctor) return null;
    const context = new Ctor();
    studio = { ...buildStudio(context), context };
  }
  // Starts suspended until a tap, and iOS suspends it again after the app
  // has been in the background.
  if (studio.context.state !== "running") void studio.context.resume().catch(() => {});
  return studio;
}

function play(recipe: keyof typeof SOUND_RECIPES) {
  const ready = getStudio();
  if (ready) SOUND_RECIPES[recipe](ready);
}

/** Turns effects down while the voice is talking, so words are always easy to hear. */
export function quietenEffects(quiet: boolean) {
  if (!studio) return;
  studio.input.gain.setTargetAtTime(quiet ? 0.4 : 1, studio.context.currentTime, quiet ? 0.05 : 0.25);
}

/** Soft blip for any button or link. */
export const playTap = () => play("tap");
/** A card turning over. */
export const playFlip = () => play("flip");
/** A balloon popping. */
export const playPop = () => play("pop");
/** Gentle "not that one". */
export const playOops = () => play("oops");
/** Coins dropping into the purse. */
export const playCoin = () => play("coin");
/** Right answer. */
export const playWin = () => play("win");
/** Finished a whole round. */
export const playFanfare = () => play("fanfare");
/** One note of a tune, in games where the pitch matters. */
export function playNote(pitch: number) {
  const ready = getStudio();
  if (ready) playNotes(ready, [{ pitch, length: 0.7, volume: 0.28 }]);
}
