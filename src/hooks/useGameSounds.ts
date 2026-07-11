import { useEffect, useRef } from "react";
import { useGameStore } from "@/store/gameStore";
import { useSound } from "./useSound";

/** Watches game state transitions and plays the matching chiptune sound. */
export function useGameSounds() {
  const { playFlip, playMatch, playMismatch, playWin } = useSound();

  const flippedIds = useGameStore((s) => s.flippedIds);
  const matchedPairs = useGameStore((s) => s.matchedPairs);
  const isEvaluating = useGameStore((s) => s.isEvaluating);
  const phase = useGameStore((s) => s.phase);

  const prevFlippedLen = useRef(0);
  const prevMatched = useRef(0);
  const prevEvaluating = useRef(false);
  const prevPhase = useRef(phase);

  useEffect(() => {
    if (flippedIds.length > prevFlippedLen.current) playFlip();
    prevFlippedLen.current = flippedIds.length;
  }, [flippedIds.length, playFlip]);

  useEffect(() => {
    if (matchedPairs > prevMatched.current) playMatch();
    prevMatched.current = matchedPairs;
  }, [matchedPairs, playMatch]);

  useEffect(() => {
    if (isEvaluating && !prevEvaluating.current) playMismatch();
    prevEvaluating.current = isEvaluating;
  }, [isEvaluating, playMismatch]);

  useEffect(() => {
    if (phase === "won" && prevPhase.current !== "won") playWin();
    prevPhase.current = phase;
  }, [phase, playWin]);
}
