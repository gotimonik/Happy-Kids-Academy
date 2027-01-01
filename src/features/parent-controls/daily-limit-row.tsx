"use client";

import { Hourglass } from "lucide-react";
import { SettingRow } from "@/features/settings/setting-row";
import { useTranslation } from "@/lib/i18n/use-translation";
import { requestParentalGate } from "@/lib/parental-gate/request-parental-gate";
import { cn } from "@/lib/utils";
import { DAILY_LIMITS, useParentControlsStore } from "@/store/parent-controls-store";

export function DailyLimitRow() {
  const limit = useParentControlsStore((state) => state.dailyLimit);
  const setLimit = useParentControlsStore((state) => state.setDailyLimit);
  const t = useTranslation();
  return (
    <SettingRow
      accentColor="#1FA866"
      icon={<Hourglass className="size-6" />}
      label={t("limit.setting")}
      hint={t("limit.hint")}
      control={
        <div role="radiogroup" aria-label={t("limit.setting")} className="flex flex-wrap gap-1.5">
          {DAILY_LIMITS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              role="radio"
              aria-checked={limit === minutes}
              aria-label={minutes === 0 ? t("limit.off") : t("limit.minutes", { count: minutes })}
              onClick={async () => {
                if (minutes !== limit && (await requestParentalGate("settings"))) setLimit(minutes);
              }}
              className={cn(
                "flex h-11 min-w-11 items-center justify-center rounded-2xl px-2.5 font-extrabold transition-transform active:scale-95",
                limit === minutes ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground",
              )}
            >
              {minutes === 0 ? t("limit.off") : minutes}
            </button>
          ))}
        </div>
      }
    />
  );
}
