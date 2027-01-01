import { useActivityStore } from "./activity-store";
import { useBrainStore } from "./brain-store";
import { useDailyChallengeStore } from "./daily-challenge-store";
import { useDailyPickStore } from "./daily-pick-store";
import { useLessonPositionStore } from "./lesson-position-store";
import { usePetStore } from "./pet-store";
import { useProgressStore } from "./progress-store";
import { useStickerStore } from "./sticker-store";
import { useStreakStore } from "./streak-store";
import { useWorldStore } from "./world-store";
import { useWritingPracticeStore } from "./writing-practice-store";

/** Settings' "Reset Progress". Saved drawings and colorings are kept: they're the child's own work. */
export function resetChildProgress() {
  useProgressStore.getState().resetProgress();
  useWritingPracticeStore.getState().resetAll();
  useStreakStore.getState().resetAll();
  useDailyChallengeStore.getState().resetAll();
  useDailyPickStore.getState().resetAll();
  useLessonPositionStore.getState().resetAll();
  useBrainStore.getState().resetAll();
  useActivityStore.getState().resetAll();
  usePetStore.getState().resetAll();
  useStickerStore.getState().resetAll();
  useWorldStore.getState().resetAll();
}
