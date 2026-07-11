import { useGameStore } from "@/store/gameStore";
import { DIFFICULTY_CONFIGS } from "@/data/patterns";
import Card from "./Card";

export default function GameBoard() {
  const cards = useGameStore((s) => s.cards);
  const difficulty = useGameStore((s) => s.difficulty);
  const isEvaluating = useGameStore((s) => s.isEvaluating);
  const justMatchedIds = useGameStore((s) => s.justMatchedIds);
  const flipCard = useGameStore((s) => s.flipCard);
  const config = DIFFICULTY_CONFIGS[difficulty];

  return (
    <div
      className="grid w-full gap-1.5 sm:gap-2 md:gap-2.5"
      style={{ gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))` }}
    >
      {cards.map((card) => (
        <Card
          key={card.id}
          card={card}
          isJustMatched={justMatchedIds.includes(card.id)}
          disabled={isEvaluating}
          onClick={flipCard}
        />
      ))}
    </div>
  );
}
