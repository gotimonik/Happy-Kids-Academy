import { LevelBadge } from "@/components/shared/level-badge";
import { StreakFlameBadge } from "@/components/shared/streak-flame-badge";
import { BrainGymCard, DailyChallengeCard } from "./feature-cards";
import { SurpriseBox } from "@/features/stickers/surprise-box";
import { PetCard } from "./pet-card";

/** Intrinsic size of the banner artwork (`public/images/banner-*.webp`,
 * resized from `public/images/produce/banner.png`). Passed as the `<img>`'s
 * width/height so the browser reserves the right-shaped box before the
 * image loads and the category grid below doesn't jump down. */
const BANNER_WIDTH = 1794;
const BANNER_HEIGHT = 877;

/**
 * Home page hero: the Happy Kids Academy brand banner, with the child's
 * level / streak badges in a row underneath.
 *
 * Rendered statically (no client-only gating or entrance animation), so the
 * banner is in the exported HTML and paints immediately — on the web and in
 * the native apps alike. The badges read persisted progress and already
 * render their own pulsing placeholders until the store hydrates.
 *
 * The banner's lettering is artwork, so the page's `<h1>` stays in the DOM
 * for screen readers and SEO, visually hidden, and the image's `alt`
 * carries what the artwork says.
 */
export function HomeHero() {
  return (
    <section aria-labelledby="home-hero-title" className="grid items-center gap-x-5 gap-y-4 lg:grid-cols-[1.35fr_1fr]">
      <h1 id="home-hero-title" className="sr-only">
        Happy Kids Academy
      </h1>
      <div className="panel-3d overflow-hidden rounded-3xl border-4 border-white">
        {/* Plain <img>: `output: "export"` has no image optimizer, so
            next/image would add nothing here; srcSet does the sizing. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/banner-1794.webp"
          srcSet="/images/banner-900.webp 900w, /images/banner-1794.webp 1794w"
          // Content column width: full width minus page padding on phones; minus
          // padding + SideNav (14rem) + gap from `md`; capped by max-w-6xl. From `lg` it shares the row with the cards.
          sizes="(min-width: 1024px) 480px, (min-width: 768px) calc(100vw - 19.5rem), calc(100vw - 2rem)"
          width={BANNER_WIDTH}
          height={BANNER_HEIGHT}
          alt="Happy Kids Academy — Learn, play and grow every day! Alphabet and phonics, numbers and counting, colors and shapes, animals and words, puzzles and games. Fun and interactive learning for kids."
          fetchPriority="high"
          decoding="async"
          className="block h-auto w-full"
        />
      </div>
      <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <LevelBadge />
        <StreakFlameBadge />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <PetCard />
        <SurpriseBox />
        <DailyChallengeCard />
        <BrainGymCard />
      </div>
      </div>
    </section>
  );
}
