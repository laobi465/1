import { useEffect, useState } from "react";
import { useGameStore } from "@/store/gameStore";
import { DIFFICULTY_CONFIGS } from "@/data/patterns";
import { formatTimePrecise } from "@/lib/utils";
import { cn } from "@/lib/utils";

function ResultRow({
  label,
  value,
  highlight,
  record,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  record?: boolean;
}) {
  return (
    <div
      className="flex items-center justify-between border-b-2 border-dashed border-white/10 px-4 py-3"
    >
      <span className="font-terminal text-lg text-white/60">{label}</span>
      <span
        className={cn("font-pixel text-sm sm:text-base", highlight ? "text-neon-yellow" : "text-neon-cyan")}
        style={{ textShadow: `0 0 8px currentColor` }}
      >
        {value}
        {record && (
          <span className="ml-2 animate-blink font-pixel text-[8px] text-neon-green">
            NEW!
          </span>
        )}
      </span>
    </div>
  );
}

export default function ResultModal() {
  const phase = useGameStore((s) => s.phase);
  const lastResult = useGameStore((s) => s.lastResult);
  const bestRecords = useGameStore((s) => s.bestRecords);
  const restart = useGameStore((s) => s.restart);
  const backToMenu = useGameStore((s) => s.backToMenu);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (phase === "won") {
      setVisible(false);
      const t = window.setTimeout(() => setVisible(true), 60);
      return () => window.clearTimeout(t);
    }
    setVisible(false);
  }, [phase]);

  if (phase !== "won" || !lastResult) return null;

  const cfg = DIFFICULTY_CONFIGS[lastResult.difficulty];
  const rec = bestRecords[lastResult.difficulty];
  const anyRecord = lastResult.isTimeRecord || lastResult.isMovesRecord;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="游戏胜利"
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      <div
        className={cn(
          "pixel-panel relative w-full max-w-md p-6 sm:p-8",
          visible ? "animate-pop-in" : "opacity-0",
        )}
      >
        {/* corner accents */}
        <span className="absolute -left-1 -top-1 h-4 w-4 bg-neon-pink" style={{ boxShadow: "0 0 8px #ff2a6d" }} />
        <span className="absolute -right-1 -top-1 h-4 w-4 bg-neon-cyan" style={{ boxShadow: "0 0 8px #05d9e8" }} />
        <span className="absolute -bottom-1 -left-1 h-4 w-4 bg-neon-yellow" style={{ boxShadow: "0 0 8px #f9f871" }} />
        <span className="absolute -bottom-1 -right-1 h-4 w-4 bg-neon-green" style={{ boxShadow: "0 0 8px #00ff9f" }} />

        <div className="mb-5 text-center">
          <h2
            className="font-pixel text-2xl text-neon-yellow animate-glow-pulse sm:text-3xl"
            style={{ textShadow: "0 0 12px #f9f871, 0 0 24px rgba(249,248,113,0.5)" }}
          >
            VICTORY
          </h2>
          <p className="mt-2 font-terminal text-lg text-white/50">
            {cfg.label} · {cfg.cols}×{cfg.rows} CLEARED
          </p>
        </div>

        <div className="mb-5">
          <ResultRow
            label="TIME"
            value={formatTimePrecise(lastResult.time)}
            highlight
            record={lastResult.isTimeRecord}
          />
          <ResultRow
            label="MOVES"
            value={String(lastResult.moves)}
            highlight
            record={lastResult.isMovesRecord}
          />
          {rec && (
            <ResultRow
              label="BEST"
              value={`${rec.bestMoves}M · ${formatTimePrecise(rec.bestTime)}`}
            />
          )}
        </div>

        {anyRecord && (
          <p className="mb-4 text-center font-pixel text-[10px] text-neon-green animate-blink">
            ★ NEW RECORD ★
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={restart}
            className="pixel-btn flex-1 py-3 text-xs sm:text-sm"
            style={{ background: cfg.accent }}
          >
            PLAY AGAIN
          </button>
          <button
            type="button"
            onClick={backToMenu}
            className="pixel-btn flex-1 py-3 text-xs sm:text-sm"
            style={{ background: "#2d1b3d" }}
          >
            MENU
          </button>
        </div>
      </div>
    </div>
  );
}
