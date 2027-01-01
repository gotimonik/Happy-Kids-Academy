"use client";

import { Bell } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { SettingRow } from "@/features/settings/setting-row";
import { useTranslation } from "@/lib/i18n/use-translation";
import { requestParentalGate } from "@/lib/parental-gate/request-parental-gate";
import { cancelParentReminder, canRemind, setParentReminder, type ReminderResult } from "@/lib/reminder/parent-reminder";
import { useOnDevice } from "@/lib/use-on-device";
import { useParentControlsStore } from "@/store/parent-controls-store";

export function ReminderRow() {
  const on = useParentControlsStore((state) => state.reminderOn);
  const time = useParentControlsStore((state) => state.reminderTime);
  const setReminder = useParentControlsStore((state) => state.setReminder);
  const available = useOnDevice(canRemind, false);
  const [problem, setProblem] = useState<Exclude<ReminderResult, "on"> | null>(null);
  const t = useTranslation();

  async function turnOn(at: string) {
    const result = await setParentReminder(at, { title: t("reminder.title"), body: t("reminder.body") });
    setProblem(result === "on" ? null : result);
    setReminder(result === "on", at);
  }

  return (
    <SettingRow
      accentColor="#E8740C"
      icon={<Bell className="size-6" />}
      label={t("reminder.setting")}
      hint={available ? t("reminder.hint") : t("reminder.appOnly")}
      control={
        <div className="flex flex-wrap items-center gap-3">
          {on && available && (
            <input
              type="time"
              // Saved when the picker closes, not on every turn of its wheels.
              key={time}
              defaultValue={time}
              aria-label={t("reminder.time")}
              onBlur={async (event) => {
                const input = event.currentTarget;
                const next = input.value;
                if (!next || next === time) return;
                if (await requestParentalGate("settings")) await turnOn(next);
                else input.value = time;
              }}
              className="h-11 rounded-2xl border-2 border-border bg-background px-3 text-lg font-extrabold"
            />
          )}
          <Switch
            checked={on && available}
            disabled={!available}
            aria-label={t("reminder.setting")}
            onCheckedChange={async (checked) => {
              if (!(await requestParentalGate("settings"))) return;
              if (checked) return turnOn(time);
              await cancelParentReminder();
              setReminder(false, time);
            }}
          />
          {problem && (
            <p role="alert" className="basis-full text-sm font-bold text-destructive">
              {problem === "not-allowed" ? t("reminder.notAllowed") : t("reminder.failed")}
            </p>
          )}
        </div>
      }
    />
  );
}
