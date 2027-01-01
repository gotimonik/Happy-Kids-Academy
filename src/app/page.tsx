import type { Metadata } from "next";
import { JsonLd } from "@/components/shared/json-ld";
import { LearnGrid, PlayGrid } from "@/features/home/category-grid";
import { HomeHero } from "@/features/home/home-hero";
import { InstallAppBanner } from "@/features/home/install-app-banner";
import { MyCorner } from "@/features/home/my-corner";
import { StreakWelcomeModal } from "@/features/home/streak-welcome-modal";
import { websiteJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = {
  description:
    "Explore alphabet, numbers, math, shapes, colors, animals, Gujarati, and Hindi through playful lessons, quizzes, and games for young children.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <JsonLd data={websiteJsonLd()} />
      <StreakWelcomeModal />
      <HomeHero />
      {/* Lessons come first: they're what the app is for, so they show without scrolling. */}
      <LearnGrid />
      <MyCorner />
      <PlayGrid />
      <InstallAppBanner />
    </div>
  );
}
