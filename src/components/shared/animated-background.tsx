import { Emoji } from "./emoji";
import { ThemeSky } from "./theme-sky";

const CLOUDS = [
  { top: "5.5rem", size: "8rem", duration: "95s", delay: "-25s" },
  { top: "15rem", size: "11rem", duration: "140s", delay: "-95s" },
  { top: "26rem", size: "6.5rem", duration: "115s", delay: "-60s" },
] as const;

/** Trees and friends standing on the hills: percent from the left, and up from the bottom. */
const SCENERY = [
  { art: "🌳", left: "5%", bottom: "46%", size: "4.5rem" },
  { art: "🌲", left: "21%", bottom: "54%", size: "3rem" },
  { art: "🏠", left: "71%", bottom: "58%", size: "3.25rem" },
  { art: "🌳", left: "86%", bottom: "50%", size: "4rem" },
  { art: "🌼", left: "36%", bottom: "26%", size: "1.5rem" },
  { art: "🌼", left: "61%", bottom: "30%", size: "1.25rem" },
  { art: "🌻", left: "93%", bottom: "24%", size: "2rem" },
] as const;

/**
 * The little world behind every screen: sun, drifting clouds, a balloon, and
 * rolling hills along the bottom. Shading on each layer gives it depth, and
 * it fills the space under short game screens.
 *
 * Fixed behind the content and never tappable. Everything moves with CSS
 * transforms only, so it stays smooth on older phones, and it holds still
 * for anyone who prefers reduced motion (handled in `globals.css`). In dark
 * mode the same scene becomes night through the `--scene-*` colors.
 */
export function AnimatedBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="scene-sun absolute -right-5 top-16 size-20 rounded-full md:right-[5%] md:top-24 md:size-24" />

      {CLOUDS.map((cloud) => (
        <svg
          key={cloud.top}
          viewBox="0 0 120 64"
          className="animate-cloud absolute left-0 dark:opacity-15"
          style={{ top: cloud.top, width: cloud.size, animationDuration: cloud.duration, animationDelay: cloud.delay }}
        >
          <defs>
            <radialGradient id="cloud-puff" cx="40%" cy="25%" r="80%">
              <stop offset="0.45" stopColor="#fff" />
              <stop offset="1" stopColor="#c9e4fb" />
            </radialGradient>
          </defs>
          <g fill="url(#cloud-puff)">
            <rect x="8" y="34" width="104" height="26" rx="13" />
            <circle cx="34" cy="34" r="17" />
            <circle cx="61" cy="26" r="23" />
            <circle cx="88" cy="37" r="15" />
          </g>
        </svg>
      ))}

      <span className="animate-balloon absolute left-[8%] top-[38%] text-5xl dark:opacity-60">
        <Emoji>🎈</Emoji>
      </span>

      <ThemeSky />

      <div className="absolute inset-x-0 bottom-0 h-[34vh] min-h-52">
        <svg viewBox="0 0 1440 360" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <defs>
            {[1, 2, 3].map((layer) => (
              <linearGradient key={layer} id={`hill-${layer}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={`var(--scene-hill-${layer}-top)`} />
                <stop offset="1" stopColor={`var(--scene-hill-${layer})`} />
              </linearGradient>
            ))}
          </defs>
          <path fill="url(#hill-1)" d="M0 150C200 40 420 30 640 130S1100 190 1440 70V360H0Z" />
          <path fill="url(#hill-2)" d="M0 190C260 120 480 250 760 200S1220 100 1440 190V360H0Z" />
          <path fill="url(#hill-3)" d="M0 280C300 200 560 320 860 270S1260 230 1440 290V360H0Z" />
        </svg>
        {SCENERY.map((item, index) => (
          <span
            key={index}
            className="animate-sway absolute origin-bottom leading-none dark:brightness-50"
            style={{ left: item.left, bottom: item.bottom, fontSize: item.size, animationDelay: `${index * -0.7}s` }}
          >
            <Emoji>{item.art}</Emoji>
          </span>
        ))}
      </div>
    </div>
  );
}
