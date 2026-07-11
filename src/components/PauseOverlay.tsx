import { useGameStore } from "@/store/gameStore";

/** Shown when the game is paused — dims the board and shows a blinking PAUSED sign. */
export default function PauseOverlay() {
  const phase = useGameStore((s) => s.phase);
  if (phase !== "paused") return null;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-bg-deep/80 backdrop-blur-[2px]">
      <div className="flex flex-col items-center gap-3">
        <h2
          className="font-pixel text-3xl text-neon-cyan animate-blink sm:text-4xl"
          style={{ textShadow: "0 0 12px #05d9e8, 0 0 28px rgba(5,217,232,0.5)" }}
        >
          PAUSED
        </h2>
        <p className="font-terminal text-lg text-white/50">
          &gt; PRESS PLAY TO CONTINUE_
        </p>
      </div>
    </div>
  );
}
