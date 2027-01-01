"use client";

import { Star } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Hills } from "./hills";

/**
 * The logo cut into pieces (from `public/logo.png`), all on the same square so
 * they line up. `depth` is how far each one comes forward while the logo
 * turns. Furthest back first.
 */
const PIECES = [
  { name: "words", depth: 0 },
  { name: "ribbon", depth: 34 },
  { name: "star", depth: 56 },
  { name: "small-stars", depth: 90 },
] as const;

/** Darker copies stacked behind a piece, so it has a thick side when it turns. Furthest back first. */
const SIDE_LAYERS = [4, 3, 2, 1];

const BURST_COLORS = ["#FFD84D", "#FF7BC8", "#5BC0FF", "#6EE07F", "#FFA24D", "#B58CFF"];
const BURST = Array.from({ length: 12 }, (_, index) => ({
  color: BURST_COLORS[index % BURST_COLORS.length],
  angle: index * 30 + (index % 2) * 9,
  distance: index % 2 ? 24 : 19,
  size: index % 3 ? "1.5rem" : "2.1rem",
}));

/** A little longer than the whole animation, in case its end is never reported. */
const SAFETY_MS = 3000;

const pictureUrl = (name: string) => `/images/opening/${name}.webp`;

/** Gets the pictures ready to draw. False if any is missing or slow, so the app never waits on them. */
export function loadOpeningPictures(): Promise<boolean> {
  const loading = Promise.all(
    PIECES.map(({ name }) => {
      const image = new Image();
      image.src = pictureUrl(name);
      return image.decode();
    }),
  ).then(
    () => true,
    () => false,
  );
  const tooSlow = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 1500));
  return Promise.race([loading, tooSlow]);
}

/**
 * The app's opening: the launch screen's logo comes to life. It swings round
 * in 3D while the star hops and spins, a shine crosses it, little stars pop
 * out, the sky and hills come up behind, and it flies off to show the app.
 * A tap skips to the end.
 *
 * Until `playing`, it's an exact copy of the still launch screen
 * (`assets/splash.png`), so nothing jumps when that is lifted. The movement is
 * all CSS: see `.opening` in globals.css.
 */
export function LogoOpening({ playing, onDone }: { playing: boolean; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // On the element itself, not through React: this must stop the tap before it reaches the
    // listeners on `document`, where it would also close a welcome card waiting underneath.
    function skip(event: Event) {
      event.stopPropagation();
      setSkipped(true);
    }
    element.addEventListener("pointerdown", skip);
    return () => element.removeEventListener("pointerdown", skip);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(onDone, SAFETY_MS);
    return () => clearTimeout(timer);
  }, [playing, onDone]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("opening", playing && "opening-playing", playing && skipped && "opening-skipped")}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onDone();
      }}
    >
      <div className="opening-sky" />
      <div className="opening-hills">
        <Hills id="opening-hill" />
      </div>

      {BURST.map((star, index) => (
        <span
          key={index}
          className="opening-burst"
          style={{ "--angle": `${star.angle}deg`, "--distance": `${star.distance}vmax`, color: star.color } as CSSProperties}
        >
          <Star className="fill-current" style={{ width: star.size, height: star.size }} />
        </span>
      ))}

      <div className="opening-flight">
        <div className="opening-logo">
          {PIECES.map(({ name, depth }) => (
            <div key={name} className={cn("opening-piece", name === "star" && "opening-hop")}>
              {SIDE_LAYERS.map((layer) => (
                // eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer
                <img
                  key={layer}
                  src={pictureUrl(name)}
                  alt=""
                  className="opening-layer opening-side"
                  style={{ "--z": `${depth - layer * 2}px` } as CSSProperties}
                />
              ))}
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer */}
              <img src={pictureUrl(name)} alt="" className="opening-layer" style={{ "--z": `${depth}px` } as CSSProperties} />
              {name === "words" && (
                <span className="opening-layer opening-shine" style={{ "--z": "1px", maskImage: `url(${pictureUrl(name)})` } as CSSProperties}>
                  <span />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
