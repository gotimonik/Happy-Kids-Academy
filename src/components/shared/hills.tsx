/** The rolling hills, filling whatever box they're put in. `id` keeps the gradients apart when drawn twice. */
export function Hills({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 360" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={`${id}-far`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--scene-far-top)" />
          <stop offset="0.6" stopColor="var(--scene-far)" />
        </linearGradient>
        {[1, 2, 3].map((layer) => (
          <linearGradient key={layer} id={`${id}-${layer}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={`var(--scene-hill-${layer}-top)`} />
            <stop offset="1" stopColor={`var(--scene-hill-${layer})`} />
          </linearGradient>
        ))}
      </defs>
      <path fill={`url(#${id}-far)`} d="M0 90C120 20 240 10 380 75S640 130 820 70S1160 15 1440 70V360H0Z" />
      <path fill={`url(#${id}-1)`} d="M0 150C200 40 420 30 640 130S1100 190 1440 70V360H0Z" />
      <path fill={`url(#${id}-2)`} d="M0 190C260 120 480 250 760 200S1220 100 1440 190V360H0Z" />
      <path fill={`url(#${id}-3)`} d="M0 280C300 200 560 320 860 270S1260 230 1440 290V360H0Z" />
    </svg>
  );
}
