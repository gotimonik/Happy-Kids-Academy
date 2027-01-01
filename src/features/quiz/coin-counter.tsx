"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { playCoin } from "@/lib/audio/sounds";
import { Emoji } from "@/components/shared/emoji";

const COINS = [
  { x: -95, y: -130 },
  { x: -50, y: -165 },
  { x: 0, y: -180 },
  { x: 55, y: -160 },
  { x: 100, y: -125 },
  { x: -75, y: -95 },
  { x: 80, y: -90 },
] as const;

const COUNT_MS = 700;

/** Counts up to `value` whenever it grows, while coins fly into the purse. */
export function CoinCounter({ value, label }: { value: number; label: string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown === value) return;
    playCoin();
    const from = shown;
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const progress = reduced ? 1 : Math.min(1, (now - startedAt) / COUNT_MS);
      setShown(Math.round(from + (value - from) * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- starts again only when there are new coins, not on each step
  }, [value, reduced]);

  return (
    <span className="relative inline-flex">
      <span
        aria-label={label}
        className="inline-flex h-12 min-w-28 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFE08A] to-[#FFC23C] px-5 font-display text-2xl font-extrabold text-[#6B3A00] shadow-[inset_0_2px_1px_rgba(255,255,255,0.8),0_4px_0_0_#D98E00]"
      >
        <span aria-hidden="true" className="text-3xl leading-none">
          <Emoji>🪙</Emoji>
        </span>
        <span aria-hidden="true" className="tabular-nums">
          +{shown}
        </span>
      </span>
      {value > 0 && !reduced && (
        // A new key sends a fresh handful of coins each time the total grows.
        <span key={value} aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {COINS.map((from, index) => (
            <motion.span
              key={index}
              className="absolute text-3xl leading-none"
              initial={{ x: from.x, y: from.y, opacity: 0, scale: 0.4 }}
              animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0], scale: [0.4, 1.1, 1, 0.5] }}
              transition={{ duration: 0.65, delay: index * 0.07, ease: "easeIn" }}
            >
              <Emoji>🪙</Emoji>
            </motion.span>
          ))}
        </span>
      )}
    </span>
  );
}
