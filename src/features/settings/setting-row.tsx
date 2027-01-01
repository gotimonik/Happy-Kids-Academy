import type { ReactNode } from "react";

export function SettingRow({
  icon,
  label,
  hint,
  control,
  accentColor,
}: {
  icon: ReactNode;
  label: string;
  hint?: string;
  control: ReactNode;
  accentColor: string;
}) {
  return (
    <div className="flex min-h-[4.5rem] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-3xl bg-card p-3 pr-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `color-mix(in srgb, ${accentColor} 16%, transparent)`, color: accentColor }}
        >
          {icon}
        </span>
        <span>
          <span className="block font-display text-xl font-bold leading-tight">{label}</span>
          {hint && <span className="block text-sm font-semibold text-muted-foreground">{hint}</span>}
        </span>
      </div>
      {control}
    </div>
  );
}
