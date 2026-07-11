import { useEffect, useRef } from "react";
import { useGameStore } from "@/store/gameStore";

/**
 * Drives the game timer while in the `playing` phase.
 * Uses real timestamps so pause/resume stays accurate.
 */
export function useTimer() {
  const phase = useGameStore((s) => s.phase);
  const tick = useGameStore((s) => s.tick);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== "playing") {
      lastRef.current = null;
      return;
    }

    let raf = 0;
    lastRef.current = performance.now();

    const loop = () => {
      const now = performance.now();
      const last = lastRef.current ?? now;
      const delta = now - last;
      lastRef.current = now;
      if (delta > 0) tick(delta);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lastRef.current = null;
    };
  }, [phase, tick]);
}
