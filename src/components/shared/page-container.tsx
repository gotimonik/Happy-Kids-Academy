import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function PageContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(// The header already names the screen on phones, so a page's own
        // top-level heading is only shown from `md` up.
        "animate-in fade-in duration-200 flex w-full flex-col gap-4 md:gap-6 max-md:[&>h1]:sr-only", className)}
      {...props}
    />
  );
}
