"use client";

import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useStickerStore } from "@/store/sticker-store";
import { useTranslation } from "@/lib/i18n/use-translation";
import { BedtimeCard } from "./bedtime-card";
import { BrainGymCard, DailyChallengeCard, FeatureCard } from "./feature-cards";
import { PetCard } from "./pet-card";

/** The child's own things and the daily extras, between the lessons and the games. */
export function MyCorner() {
  const t = useTranslation();
  const hydrated = useStoreHydrated(useStickerStore);
  const stickers = useStickerStore((state) => state.stickers.length);

  return (
    <section aria-labelledby="corner-heading" className="flex flex-col gap-3">
      <h2 id="corner-heading" className="font-display text-xl font-bold">
        {t("home.corner")}
      </h2>
      <div className="grid auto-rows-fr grid-cols-2 gap-4 lg:grid-cols-3">
        <div className="col-span-2 lg:col-span-1">
          <PetCard />
        </div>
        <div>
          <FeatureCard
            href="/stickers"
            art="📖"
            color="#00959B"
            title={t("stickers.title")}
            subtitle={t("stickers.count", { count: hydrated ? stickers : 0 })}
          />
        </div>
        <FeatureCard href="/world" art="🏰" color="#3E9B3A" title={t("world.title")} subtitle={t("world.subtitle")} />
        <DailyChallengeCard />
        <BrainGymCard />
        <BedtimeCard />
      </div>
    </section>
  );
}
