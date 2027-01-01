"use client";

import { useEffect, useRef } from "react";
import type { BodyLayer } from "@/lib/body/parts";
import { BodyStage } from "./body-stage";

const LAYERS_TO_FETCH: readonly BodyLayer[] = ["bones", "inside", "muscles"];

/**
 * Puts the 3D body on the page. Loaded on its own (see `BodyExplorer`), so
 * three.js is only downloaded by children who open this page.
 */
export default function BodyCanvas({
  label,
  onReady,
  onTouch,
  onFail,
}: {
  label: string;
  onReady: (stage: BodyStage) => void;
  onTouch: (id: string | null, near: ReadonlySet<string>) => void;
  onFail: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const callbacks = useRef({ onReady, onTouch, onFail });
  useEffect(() => {
    callbacks.current = { onReady, onTouch, onFail };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let stage: BodyStage;
    try {
      stage = new BodyStage(canvas, (id, near) => callbacks.current.onTouch(id, near));
    } catch {
      // No 3D graphics on this device.
      callbacks.current.onFail();
      return;
    }
    let closed = false;
    stage.show("outside").then(
      async () => {
        if (closed) return;
        callbacks.current.onReady(stage);
        stage.hello();
        // The rest comes quietly afterwards, so every tab opens at once and works offline later.
        for (const layer of LAYERS_TO_FETCH) {
          if (!closed) await stage.preload(layer).catch(() => undefined);
        }
      },
      () => !closed && callbacks.current.onFail()
    );
    return () => {
      closed = true;
      stage.destroy();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className="absolute inset-0 size-full touch-none cursor-grab active:cursor-grabbing"
    />
  );
}
