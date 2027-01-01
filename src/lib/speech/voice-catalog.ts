"use client";

let cachedVoices: SpeechSynthesisVoice[] = [];
let loadPromise: Promise<SpeechSynthesisVoice[]> | null = null;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForVoices(
  maxAttempts = 20,
  interval = 250
): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }

  for (let i = 0; i < maxAttempts; i++) {
    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      cachedVoices = voices;
      return voices;
    }

    await sleep(interval);
  }

  return [];
}

export async function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }

  if (cachedVoices.length > 0) {
    return cachedVoices;
  }

  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = waitForVoices();

  const voices = await loadPromise;

  cachedVoices = voices;
  loadPromise = null;

  return voices;
}

export function primeVoiceCatalog(): void {
  void loadVoices();
}

/** Mac and iPhone ship joke voices under English. They can come first in the list, so they're ruled out by name. */
const NOVELTY =
  /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good news|grandma|grandpa|hysterical|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;
/** The clearest, friendliest of the voices that come with each system. */
const CLEAR = /^(samantha|ava|allison|susan|zoe|nicky|karen|moira|tessa|serena|kate|veena|isha|lekha|kiyara)\b/i;

/** Higher is nicer to listen to. */
function voiceScore(voice: SpeechSynthesisVoice): number {
  if (NOVELTY.test(voice.name)) return -1;
  let score = voice.default ? 1 : 0;
  if (/natural|neural|premium/i.test(voice.name)) score += 8;
  else if (/enhanced|siri/i.test(voice.name)) score += 6;
  else if (/google/i.test(voice.name)) score += 5;
  if (CLEAR.test(voice.name)) score += 3;
  // Plain robotic voices on Linux and old Android.
  if (/espeak|compact/i.test(voice.name)) score -= 3;
  return score;
}

export async function pickBestVoice(
  locale: string
): Promise<SpeechSynthesisVoice | undefined> {
  const voices =
    cachedVoices.length > 0 ? cachedVoices : await loadVoices();

  if (voices.length === 0) {
    return undefined;
  }

  const normalize = (lang: string) =>
    lang.toLowerCase().replace(/_/g, "-");

  const target = normalize(locale);
  const primary = target.split("-")[0];

  const exact = voices.filter(
    (v) => normalize(v.lang) === target
  );

  const partial = voices.filter((v) => {
    const lang = normalize(v.lang);
    return lang === primary || lang.startsWith(primary + "-");
  });

  const candidates = exact.length ? exact : partial;

  if (!candidates.length) {
    return undefined;
  }

  return candidates.reduce((best, voice) => (voiceScore(voice) > voiceScore(best) ? voice : best));
}
