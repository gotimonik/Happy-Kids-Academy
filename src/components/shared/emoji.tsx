import { Fragment } from "react";
import { splitEmoji } from "@/lib/ui/emoji-art";
import { cn } from "@/lib/utils";

/**
 * Text whose emoji are drawn as 3D pictures, identical on every phone.
 * Each picture is 1em square, so it's sized with `text-…` classes exactly
 * like a normal emoji. Anything without a picture stays as text.
 */
export function Emoji({ children, className }: { children: string; className?: string }) {
  return splitEmoji(children).map((part, index) =>
    part.src ? (
      // eslint-disable-next-line @next/next/no-img-element -- small local WebP, static export
      <img
        key={index}
        src={part.src}
        alt={part.text}
        draggable={false}
        decoding="async"
        className={cn("inline-block size-[1em] max-w-none shrink-0 object-contain align-[-0.14em]", className)}
      />
    ) : (
      <Fragment key={index}>{part.text}</Fragment>
    ),
  );
}
