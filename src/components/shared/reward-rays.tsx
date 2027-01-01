import type { ReactNode } from "react";

/** A prize on a slowly turning sunburst, popping in with a bounce. Sized by the surrounding font size. */
export function RewardRays({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="relative inline-flex size-[1.15em] items-center justify-center leading-none">
      <span className="reward-rays absolute -inset-[0.55em]" />
      <span className="reward-glow absolute -inset-[0.2em] rounded-full" />
      <span className="animate-prize-in relative block">
        <span className="animate-float block">{children}</span>
      </span>
    </span>
  );
}
