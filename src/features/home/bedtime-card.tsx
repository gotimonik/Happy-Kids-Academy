"use client";

import { isStoryTime } from "@/lib/bedtime/stories";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useOnDevice } from "@/lib/use-on-device";
import { cn } from "@/lib/utils";
import { FeatureCard } from "./feature-cards";

/** Always there, and moves to the top in the evening. */
export function BedtimeCard() {
  const t = useTranslation();
  const evening = useOnDevice(isStoryTime, false);
  return (
    <div className={cn("col-span-2 lg:col-span-1", evening && "order-first")}>
      <FeatureCard
        href="/bedtime"
        art="🌙"
        color="#3B3F8F"
        title={t("bedtime.title")}
        subtitle={evening ? t("bedtime.timeForStory") : t("bedtime.subtitle")}
      />
    </div>
  );
}
