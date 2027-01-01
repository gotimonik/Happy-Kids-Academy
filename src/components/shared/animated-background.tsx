const CLOUDS = [
  { top: "6rem", size: "9rem", duration: "90s", delay: "-20s", opacity: 0.9 },
  { top: "19rem", size: "13rem", duration: "130s", delay: "-85s", opacity: 0.7 },
  { top: "34rem", size: "8rem", duration: "110s", delay: "-50s", opacity: 0.6 },
] as const;

/**
 * A calm sky behind every screen, matching the home banner: a soft gradient
 * (on `body`, see globals.css) and three slow clouds. Deliberately plain so
 * the colorful things are always the ones you can tap, and cheap to draw:
 * the clouds only move with `transform`, with no blur, so older phones stay
 * smooth. Reduced motion is handled globally in `globals.css`.
 */
export function AnimatedBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {CLOUDS.map((cloud) => (
        <svg
          key={cloud.top}
          viewBox="0 0 120 60"
          className="animate-cloud absolute left-0 fill-white dark:fill-white/5"
          style={{
            top: cloud.top,
            width: cloud.size,
            opacity: cloud.opacity,
            animationDuration: cloud.duration,
            animationDelay: cloud.delay,
          }}
        >
          <path d="M28 52a18 18 0 1 1 3-35.700A24 24 0 0 1 76 20a16 16 0 0 1 24 10 11 11 0 0 1-2 22Z" />
        </svg>
      ))}
    </div>
  );
}
