import type { ReactNode } from "react";
import { tileGradient } from "@/lib/ui/tile-gradient";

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
      className="relative flex flex-col items-center gap-1.5 overflow-hidden rounded-3xl p-4 text-center text-white"
      style={tileGradient(accentColor)}
    >

      <span
        aria-hidden="true"
        className="relative flex size-11 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm"
      >
        {icon}
      </span>
      <span className="relative font-display text-3xl font-bold drop-shadow-sm">{value}</span>
      <span className="relative text-base font-bold">{label}</span>
    </div>
  );
}
