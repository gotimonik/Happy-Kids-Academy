"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export type FeedbackStatus = "correct" | "incorrect";

export interface FeedbackToastProps {
  status: FeedbackStatus | null;
  message: string;
}

/**
 * Bottom feedback bar shown after answering a quiz question or game round.
 * Replaces the Android app's hand-drawn bottom toast; announces via `aria-live`
 * so screen-reader / caption users get the same signal spoken feedback gave.
 */
export function FeedbackToast({ status, message }: FeedbackToastProps) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] z-40 flex justify-center md:bottom-[calc(env(safe-area-inset-bottom)+1.5rem)]">
      <AnimatePresence>
        {status && (
          <motion.div
            role={status === "incorrect" ? "alert" : "status"}
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className={cn(
              "pointer-events-auto flex max-w-md items-center gap-3 rounded-full px-5 py-2.5 text-base font-extrabold text-white shadow-xl",
              status === "correct" ? "bg-[#168A50]" : "bg-[#C2570C]",
            )}
          >
            {status === "correct" ? (
              <CheckCircle2 className="size-6 shrink-0" aria-hidden="true" />
            ) : (
              <RotateCcw className="size-6 shrink-0" aria-hidden="true" />
            )}
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
