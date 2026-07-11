import { memo } from "react";
import type { Card as CardType } from "@/types";
import { cn } from "@/lib/utils";

interface CardProps {
  card: CardType;
  isJustMatched: boolean;
  disabled: boolean;
  onClick: (id: number) => void;
}

function CardComponent({ card, isJustMatched, disabled, onClick }: CardProps) {
  const isUp = card.isFlipped || card.isMatched;
  const isLocked = card.isMatched;
  const clickable = !disabled && !isUp;

  return (
    <button
      type="button"
      disabled={!clickable}
      onClick={() => onClick(card.id)}
      aria-label={isUp ? `已翻开 ${card.pattern}` : "未翻开的卡片"}
      className="group relative aspect-square w-full select-none [perspective:900px]"
    >
      <div
        className={cn(
          "flip-inner relative h-full w-full",
          isUp && "is-flipped",
          isJustMatched && "animate-match-bounce",
        )}
      >
        {/* Face down (back of card) */}
        <div
          className={cn(
            "flip-face absolute inset-0 flex items-center justify-center overflow-hidden",
            "bg-bg-card",
            clickable && "transition-transform duration-100 group-hover:scale-[1.04] group-active:scale-95",
          )}
          style={{
            boxShadow:
              "inset 3px 3px 0 0 rgba(255,255,255,0.12), inset -3px -3px 0 0 rgba(0,0,0,0.55), 0 0 0 2px #000",
          }}
        >
          {/* checkerboard texture */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(45deg, rgba(181,55,242,0.18) 25%, transparent 25%, transparent 75%, rgba(181,55,242,0.18) 75%), linear-gradient(45deg, rgba(181,55,242,0.18) 25%, transparent 25%, transparent 75%, rgba(181,55,242,0.18) 75%)",
              backgroundSize: "10px 10px",
              backgroundPosition: "0 0, 5px 5px",
            }}
          />
          <span
            className={cn(
              "relative font-pixel text-lg text-neon-cyan transition-colors duration-200 sm:text-xl",
              clickable && "group-hover:text-neon-pink",
            )}
            style={{ textShadow: "0 0 6px currentColor" }}
          >
            ?
          </span>
        </div>

        {/* Face up (front of card — the pattern) */}
        <div
          className={cn(
            "flip-face flip-back absolute inset-0 flex items-center justify-center overflow-hidden",
            isLocked ? "bg-bg-card-hi" : "bg-bg-card-hi",
          )}
          style={{
            boxShadow: isLocked
              ? "inset 3px 3px 0 0 rgba(0,255,159,0.35), inset -3px -3px 0 0 rgba(0,0,0,0.5), 0 0 0 2px #00ff9f, 0 0 14px rgba(0,255,159,0.55)"
              : "inset 3px 3px 0 0 rgba(255,255,255,0.18), inset -3px -3px 0 0 rgba(0,0,0,0.5), 0 0 0 2px #05d9e8, 0 0 14px rgba(5,217,232,0.45)",
          }}
        >
          <span
            className={cn(
              "relative leading-none transition-all",
              "text-2xl sm:text-3xl md:text-4xl",
              isLocked && "opacity-90",
            )}
          >
            {card.pattern}
          </span>
        </div>
      </div>
    </button>
  );
}

export default memo(CardComponent);
