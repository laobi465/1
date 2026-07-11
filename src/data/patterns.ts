import type { Card, Difficulty, DifficultyConfig } from "@/types";

/**
 * Retro game themed pixel patterns used as card faces.
 * Emoji are used for crisp universal rendering and pair well
 * with the 8-bit / arcade aesthetic.
 */
export const PATTERNS: string[] = [
  "🎮",
  "👾",
  "🕹️",
  "💎",
  "⭐",
  "🍄",
  "❤️",
  "🔥",
  "⚡",
  "🌟",
  "🎯",
  "🏆",
  "💰",
  "👑",
  "🗡️",
  "🛡️",
  "🧪",
  "📜",
  "🔮",
  "🦴",
  "👽",
  "🤖",
  "💀",
  "🐉",
  "🐍",
  "🦇",
  "🎃",
  "☠️",
  "💣",
  "🗝️",
];

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    key: "easy",
    label: "EASY",
    cols: 4,
    rows: 4,
    pairs: 8,
    stars: 1,
    accent: "#00ff9f",
  },
  medium: {
    key: "medium",
    label: "NORMAL",
    cols: 6,
    rows: 6,
    pairs: 18,
    stars: 2,
    accent: "#f9f871",
  },
  hard: {
    key: "hard",
    label: "HARD",
    cols: 8,
    rows: 6,
    pairs: 24,
    stars: 3,
    accent: "#ff2a6d",
  },
};

export const DIFFICULTY_ORDER: Difficulty[] = ["easy", "medium", "hard"];

/** Fisher-Yates shuffle returning a new array. */
export function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Build a freshly shuffled deck of cards for a given difficulty. */
export function buildDeck(difficulty: Difficulty): Card[] {
  const config = DIFFICULTY_CONFIGS[difficulty];
  const chosen = shuffle(PATTERNS).slice(0, config.pairs);
  const doubled = chosen.flatMap((pattern, idx) => [
    { id: idx * 2, pattern, isFlipped: false, isMatched: false },
    { id: idx * 2 + 1, pattern, isFlipped: false, isMatched: false },
  ]);
  return shuffle(doubled).map((card, i) => ({ ...card, id: i }));
}
