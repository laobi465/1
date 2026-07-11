import { useCallback, useEffect, useRef } from "react";
import { useGameStore } from "@/store/gameStore";

type Ctx = AudioContext;

let ctxSingleton: Ctx | null = null;

function getCtx(): Ctx | null {
  if (typeof window === "undefined") return null;
  if (ctxSingleton) return ctxSingleton;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AC) return null;
  ctxSingleton = new AC();
  return ctxSingleton;
}

function tone(
  ctx: Ctx,
  opts: {
    freq: number;
    duration: number;
    type?: OscillatorType;
    startTime?: number;
    gain?: number;
    sweepTo?: number;
  },
) {
  const {
    freq,
    duration,
    type = "square",
    startTime = 0,
    gain = 0.12,
    sweepTo,
  } = opts;
  const t0 = ctx.currentTime + startTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (sweepTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), t0 + duration);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function useSound() {
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const enabledRef = useRef(soundEnabled);
  useEffect(() => {
    enabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const play = useCallback(
    (fn: (ctx: Ctx) => void) => {
      if (!enabledRef.current) return;
      const ctx = getCtx();
      if (!ctx) return;
      if (ctx.state === "suspended") void ctx.resume();
      fn(ctx);
    },
    [],
  );

  const playClick = useCallback(
    () => play((ctx) => tone(ctx, { freq: 880, duration: 0.05, type: "square", gain: 0.08 })),
    [play],
  );

  const playFlip = useCallback(
    () => play((ctx) => tone(ctx, { freq: 520, duration: 0.07, type: "square", gain: 0.1 })),
    [play],
  );

  const playMatch = useCallback(
    () =>
      play((ctx) => {
        tone(ctx, { freq: 660, duration: 0.1, type: "triangle", startTime: 0, gain: 0.14 });
        tone(ctx, { freq: 880, duration: 0.12, type: "triangle", startTime: 0.09, gain: 0.14 });
        tone(ctx, { freq: 1320, duration: 0.14, type: "triangle", startTime: 0.18, gain: 0.12 });
      }),
    [play],
  );

  const playMismatch = useCallback(
    () =>
      play((ctx) => {
        tone(ctx, { freq: 200, duration: 0.18, type: "sawtooth", sweepTo: 120, gain: 0.12 });
      }),
    [play],
  );

  const playWin = useCallback(
    () =>
      play((ctx) => {
        const notes = [523, 659, 784, 1047, 1319];
        notes.forEach((f, i) =>
          tone(ctx, {
            freq: f,
            duration: 0.16,
            type: "triangle",
            startTime: i * 0.12,
            gain: 0.15,
          }),
        );
        tone(ctx, { freq: 1568, duration: 0.4, type: "triangle", startTime: notes.length * 0.12, gain: 0.12 });
      }),
    [play],
  );

  return { playClick, playFlip, playMatch, playMismatch, playWin };
}
