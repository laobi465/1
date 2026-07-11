import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import { cn } from "@/lib/utils";

interface ControlButtonProps {
  onClick: () => void;
  label: string;
  active?: boolean;
  children: React.ReactNode;
}

function ControlButton({ onClick, label, active, children }: ControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "pixel-btn flex h-11 w-11 items-center justify-center sm:h-12 sm:w-12",
        active && "text-neon-green",
      )}
      style={active ? { boxShadow: "inset 3px 3px 0 0 rgba(0,255,159,0.3), inset -3px -3px 0 0 rgba(0,0,0,0.5), 0 0 10px rgba(0,255,159,0.4)" } : undefined}
    >
      {children}
    </button>
  );
}

export default function ControlButtons() {
  const phase = useGameStore((s) => s.phase);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const restart = useGameStore((s) => s.restart);
  const pause = useGameStore((s) => s.pause);
  const resume = useGameStore((s) => s.resume);
  const toggleSound = useGameStore((s) => s.toggleSound);

  const playing = phase === "playing" || phase === "paused";

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      <ControlButton onClick={restart} label="重新开始">
        <RotateCcw className="h-5 w-5" strokeWidth={2.5} />
      </ControlButton>

      {playing ? (
        <ControlButton
          onClick={phase === "playing" ? pause : resume}
          label={phase === "playing" ? "暂停" : "继续"}
        >
          {phase === "playing" ? (
            <Pause className="h-5 w-5" strokeWidth={2.5} />
          ) : (
            <Play className="h-5 w-5" strokeWidth={2.5} />
          )}
        </ControlButton>
      ) : null}

      <ControlButton
        onClick={toggleSound}
        label="音效开关"
        active={soundEnabled}
      >
        {soundEnabled ? (
          <Volume2 className="h-5 w-5" strokeWidth={2.5} />
        ) : (
          <VolumeX className="h-5 w-5" strokeWidth={2.5} />
        )}
      </ControlButton>
    </div>
  );
}
