import { useGameStore } from "@/store/gameStore";
import { useTimer } from "@/hooks/useTimer";
import { useGameSounds } from "@/hooks/useGameSounds";
import StatusBar from "@/components/StatusBar";
import GameBoard from "@/components/GameBoard";
import ControlButtons from "@/components/ControlButtons";
import DifficultySelector from "@/components/DifficultySelector";
import ResultModal from "@/components/ResultModal";
import PauseOverlay from "@/components/PauseOverlay";
import Starfield from "@/components/Starfield";
import CRTOverlay from "@/components/CRTOverlay";

const BOARD_MAX_WIDTH: Record<string, string> = {
  easy: "max-w-md",
  medium: "max-w-2xl",
  hard: "max-w-3xl",
};

export default function Home() {
  const phase = useGameStore((s) => s.phase);
  const difficulty = useGameStore((s) => s.difficulty);
  const moves = useGameStore((s) => s.moves);

  useTimer();
  useGameSounds();

  const inGame = phase !== "idle";

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-bg-deep">
      <Starfield />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col items-center px-4 py-6 sm:py-10">
        {/* Title */}
        <header className="flex flex-col items-center text-center">
          <div className="flex animate-flicker items-baseline gap-2 sm:gap-3">
            <span
              className="font-pixel text-2xl text-neon-cyan sm:text-4xl"
              style={{ textShadow: "0 0 8px #05d9e8, 0 0 20px rgba(5,217,232,0.5)" }}
            >
              PIXEL
            </span>
            <span
              className="font-pixel text-2xl text-neon-pink sm:text-4xl"
              style={{ textShadow: "0 0 8px #ff2a6d, 0 0 20px rgba(255,42,109,0.5)" }}
            >
              MEMORY
            </span>
          </div>
          <p className="mt-3 font-terminal text-base text-white/45 sm:text-lg">
            &gt; 8-BIT MEMORY MATCH ARCADE_
          </p>
        </header>

        {/* Body */}
        {inGame ? (
          <div className="mt-7 flex w-full flex-1 flex-col items-center gap-4 sm:mt-9 sm:gap-5">
            <StatusBar />

            <div
              className={`relative w-full ${BOARD_MAX_WIDTH[difficulty] ?? "max-w-2xl"}`}
            >
              <GameBoard />
              <PauseOverlay />
            </div>

            <ControlButtons />

            {phase === "playing" && moves === 0 && (
              <p className="font-terminal text-base text-neon-yellow/70 animate-blink">
                &gt; FLIP TWO CARDS TO FIND A MATCH_
              </p>
            )}
          </div>
        ) : (
          <div className="mt-8 w-full max-w-2xl sm:mt-12">
            <DifficultySelector />
          </div>
        )}

        {/* Footer */}
        <footer className="mt-auto pt-8">
          <p className="font-terminal text-sm text-white/25">
            © PIXEL MEMORY · INSERT COIN TO CONTINUE
          </p>
        </footer>
      </main>

      <ResultModal />
      <CRTOverlay />
    </div>
  );
}
