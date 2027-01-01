import { LevelBadge } from "@/components/shared/level-badge";
import { StreakFlameBadge } from "@/components/shared/streak-flame-badge";
import { ChildChip } from "@/features/children/child-chip";
import { ThemeBadge } from "./theme-badge";
import { AdventurePath } from "@/features/adventure/adventure-path";

/** Intrinsic size of the banner artwork (`public/images/banner-3d-*.webp`). Passed as the `<img>`'s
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
    <section aria-labelledby="home-hero-title" className="grid gap-4 lg:grid-cols-2">
      <h1 id="home-hero-title" className="sr-only">
        Happy Kids Academy
      </h1>
      <div className="panel-3d relative overflow-hidden rounded-3xl border-4 border-white">
        {/* Plain <img>: `output: "export"` has no image optimizer, so
            next/image would add nothing here; srcSet does the sizing. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/banner-3d-1794.webp"
          srcSet="/images/banner-3d-900.webp 900w, /images/banner-3d-1794.webp 1794w"
          // Full width minus the page padding; from `lg` it shares the row with the adventure, half each, capped by max-w-6xl.
          sizes="(min-width: 1024px) 540px, (min-width: 768px) calc(100vw - 4rem), calc(100vw - 2rem)"
          width={BANNER_WIDTH}
          height={BANNER_HEIGHT}
          alt="Happy Kids Academy: a smiling star in a graduation cap waves beside a rainbow, letter blocks and an open book."
          fetchPriority="high"
          decoding="async"
          // Beside the adventure card it fills the row, so both are the same height.
          className="block h-auto w-full lg:h-full lg:object-cover"
        />
        {/* The star is its own picture, in exactly the spot it was rendered for, so it can bounce. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/banner-3d-star.webp"
          alt=""
          width={620}
          height={554}
          decoding="async"
          className="animate-star-dance absolute left-[59.09%] top-[27.14%] h-auto w-[30.8%] origin-bottom"
        />
      </div>
      {/* One row of badges: under the banner on phones, across the top from `lg`. */}
      <div className="flex min-w-0 gap-2 sm:flex-wrap lg:order-first lg:col-span-2">
        <ChildChip />
        {/* Phones have room for one row, and the stars are already in the top bar. */}
        <span className="hidden sm:contents">
          <LevelBadge />
        </span>
        <StreakFlameBadge />
        <ThemeBadge />
      </div>
      <AdventurePath />
    </section>
  );
}
