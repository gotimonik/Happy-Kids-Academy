import type { CSSProperties, ReactNode } from "react";

export function RewardStatCard({
  icon,
  label,
  value,
  accentColor,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  accentColor: string;
}) {
  return (
    <div
      className="block-3d relative flex flex-col items-center gap-1 rounded-2xl p-3 text-center text-white"
      style={{ "--block": accentColor } as CSSProperties}
    >

      <span
        aria-hidden="true"
        className="relative flex size-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm"
      >
        {icon}
      </span>
      <span className="relative font-display text-2xl font-bold drop-shadow-sm">{value}</span>
      <span className="relative text-sm font-bold">{label}</span>
    </div>
  );
}
