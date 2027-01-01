"use client";

import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useStickerStore } from "@/store/sticker-store";
import { useTranslation } from "@/lib/i18n/use-translation";
import { BrainGymCard, DailyChallengeCard, FeatureCard } from "./feature-cards";
import { PetCard } from "./pet-card";

/** The child's own things and the daily extras, right under the adventure. */
export function MyCorner() {
  const t = useTranslation();
  const hydrated = useStoreHydrated(useStickerStore);
  const stickers = useStickerStore((state) => state.stickers.length);

  return (
    <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      <div className="col-span-2">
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
      <FeatureCard
        href="/world"
        art="🏰"
        color="#3E9B3A"
        title={t("world.title")}
        subtitle={t("world.subtitle")}
      />
      <div className="lg:col-span-2">
        <DailyChallengeCard />
      </div>
      <div className="lg:col-span-2">
        <BrainGymCard />
      </div>
    </section>
  );
}
