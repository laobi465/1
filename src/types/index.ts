export type Difficulty = "easy" | "medium" | "hard";

export type Phase = "idle" | "playing" | "paused" | "won";

export interface Card {
  id: number;
  pattern: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface BestRecord {
  bestTime: number;
  bestMoves: number;
  date: string;
}

export type BestRecords = Record<Difficulty, BestRecord | null>;

export interface GameSettings {
  soundEnabled: boolean;
}

export interface DifficultyConfig {
  key: Difficulty;
  label: string;
  cols: number;
  rows: number;
  pairs: number;
  stars: number;
  accent: string;
}

export interface GameResult {
  difficulty: Difficulty;
  time: number;
  moves: number;
  isTimeRecord: boolean;
  isMovesRecord: boolean;
}
