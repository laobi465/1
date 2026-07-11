import { useGameStore } from "@/store/gameStore";
import { DIFFICULTY_CONFIGS } from "@/data/patterns";
import { formatTime } from "@/lib/utils";
import type { ReactNode } from "react";

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: ReactNode;
  accent: string;
}) {
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center gap-1 bg-bg-deep/60 px-2 py-2 sm:px-4"
      style={{
        boxShadow:
          "inset 2px 2px 0 0 rgba(255,255,255,0.08), inset -2px -2px 0 0 rgba(0,0,0,0.5)",
      }}
    >
      <span className="font-pixel text-[8px] tracking-widest text-white/40 sm:text-[10px]">
        {label}
      </span>
      <span
        className="font-pixel text-base sm:text-lg md:text-xl"
        style={{ color: accent, textShadow: `0 0 8px ${accent}` }}
      >
        {value}
      </span>
    </div>
  );
}

export default function StatusBar() {
  const moves = useGameStore((s) => s.moves);
  const elapsedMs = useGameStore((s) => s.elapsedMs);
  const matchedPairs = useGameStore((s) => s.matchedPairs);
  const difficulty = useGameStore((s) => s.difficulty);
  const totalPairs = DIFFICULTY_CONFIGS[difficulty].pairs;

  return (
    <div className="flex w-full gap-2">
      <Stat label="MOVES" value={String(moves).padStart(3, "0")} accent="#05d9e8" />
      <Stat label="TIME" value={formatTime(elapsedMs)} accent="#f9f871" />
      <Stat
        label="PAIRS"
        value={`${matchedPairs}/${totalPairs}`}
        accent="#00ff9f"
      />
    </div>
  );
}
