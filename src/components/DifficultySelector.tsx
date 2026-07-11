import { useGameStore } from "@/store/gameStore";
import { DIFFICULTY_CONFIGS, DIFFICULTY_ORDER } from "@/data/patterns";
import { useSound } from "@/hooks/useSound";
import type { Difficulty } from "@/types";
import { cn } from "@/lib/utils";

function Stars({ count, accent }: { count: number; accent: string }) {
  return (
    <div className="flex gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="font-pixel text-xs"
          style={{
            color: i < count ? accent : "rgba(255,255,255,0.15)",
            textShadow: i < count ? `0 0 6px ${accent}` : "none",
          }}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function DifficultySelector() {
  const bestRecords = useGameStore((s) => s.bestRecords);
  const startGame = useGameStore((s) => s.startGame);
  const { playClick } = useSound();

  const handleSelect = (d: Difficulty) => {
    playClick();
    startGame(d);
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <p className="font-terminal text-xl text-white/70 sm:text-2xl">
        &gt; SELECT DIFFICULTY_
      </p>
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        {DIFFICULTY_ORDER.map((key) => {
          const cfg = DIFFICULTY_CONFIGS[key];
          const rec = bestRecords[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleSelect(key)}
              className="pixel-btn group flex flex-col items-center gap-3 px-4 py-5"
              style={{ background: "#1a0b2e" }}
            >
              <Stars count={cfg.stars} accent={cfg.accent} />
              <span
                className="font-pixel text-sm transition-colors sm:text-base"
                style={{ color: cfg.accent, textShadow: `0 0 8px ${cfg.accent}` }}
              >
                {cfg.label}
              </span>
              <span className="font-terminal text-base text-white/50">
                {cfg.cols}×{cfg.rows} · {cfg.pairs} PAIRS
              </span>
              <div className="mt-1 flex w-full flex-col items-center gap-0.5 border-t-2 border-dashed border-white/10 pt-2">
                {rec ? (
                  <>
                    <span className="font-terminal text-sm text-white/40">
                      BEST
                    </span>
                    <span
                      className="font-pixel text-[10px] text-neon-yellow"
                      style={{ textShadow: "0 0 6px #f9f871" }}
                    >
                      {rec.bestMoves}M ·{" "}
                      {Math.floor(rec.bestTime / 1000)}S
                    </span>
                  </>
                ) : (
                  <span className="font-terminal text-sm text-white/30">
                    NO RECORD
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
