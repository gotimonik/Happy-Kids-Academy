"use client";

import { motion } from "framer-motion";
import { Emoji } from "@/components/shared/emoji";
import { cn } from "@/lib/utils";

const SPARKS = ["⭐", "🪙", "🌟", "🪙", "⭐", "🪙", "🌟", "🪙"] as const;

/** The Daily Challenge present: it wobbles, bursts open, and the bonus pops out. */
export function BonusGift({ coins, label, opened }: { coins: number; label: string; opened: boolean }) {
  return (
    <div className="relative flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#F3E8FF] to-[#FFE4F1] px-3 dark:from-[#3b2a63] dark:to-[#57294a]">
      <span aria-hidden="true" className="relative text-5xl leading-none">
        <span className={cn("block", opened ? "animate-prize-in" : "animate-box-shake")} key={opened ? "open" : "shut"}>
          <Emoji className="drop-3d">🎁</Emoji>
        </span>
        {opened && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center motion-reduce:hidden">
            {SPARKS.map((spark, index) => {
              const angle = (index / SPARKS.length) * Math.PI * 2;
              return (
                <motion.span
                  key={index}
                  className="absolute text-2xl"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.3 }}
                  animate={{ x: Math.cos(angle) * 105, y: Math.sin(angle) * 80, opacity: 0, scale: 1.2 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                >
                  <Emoji>{spark}</Emoji>
                </motion.span>
              );
            })}
          </span>
        )}
      </span>
      <span className="text-left leading-tight">
        <span className="block text-sm font-extrabold text-[#6F4EAA] dark:text-[#D9C4FF]">{label}</span>
        <span
          className={cn(
            "block font-display text-2xl font-extrabold text-[#C2185B] dark:text-[#FF9BC7]",
            opened ? "animate-prize-in" : "invisible",
          )}
        >
          +{coins}
        </span>
      </span>
    </div>
  );
}
