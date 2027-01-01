import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function PageContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-in fade-in duration-200 flex w-full flex-col gap-4 md:gap-6 [&>h1]:text-center",
        // One visible title per page: the header names the screen on phones, and
        // from `md` up the breadcrumb does where there is one.
        "max-md:[&>h1]:sr-only [&>nav[aria-label=Breadcrumb]~h1]:sr-only",
        className,
      )}
      {...props}
    />
  );
}
