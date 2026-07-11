import { create } from "zustand";
import type {
  BestRecord,
  BestRecords,
  Card,
  Difficulty,
  GameResult,
  GameSettings,
  Phase,
} from "@/types";
import { buildDeck, DIFFICULTY_CONFIGS } from "@/data/patterns";

const BEST_RECORDS_KEY = "pixel-memory:best-records";
const SETTINGS_KEY = "pixel-memory:settings";

const EMPTY_RECORDS: BestRecords = {
  easy: null,
  medium: null,
  hard: null,
};

function loadBestRecords(): BestRecords {
  try {
    const raw = localStorage.getItem(BEST_RECORDS_KEY);
    if (!raw) return { ...EMPTY_RECORDS };
    const parsed = JSON.parse(raw) as Partial<BestRecords>;
    return { ...EMPTY_RECORDS, ...parsed };
  } catch {
    return { ...EMPTY_RECORDS };
  }
}

function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { soundEnabled: true };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return { soundEnabled: parsed.soundEnabled ?? true };
  } catch {
    return { soundEnabled: true };
  }
}

function persistBestRecords(records: BestRecords) {
  try {
    localStorage.setItem(BEST_RECORDS_KEY, JSON.stringify(records));
  } catch {
    /* ignore quota errors */
  }
}

function persistSettings(settings: GameSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

interface GameState {
  phase: Phase;
  difficulty: Difficulty;
  cards: Card[];
  flippedIds: number[];
  moves: number;
  matchedPairs: number;
  elapsedMs: number;
  isEvaluating: boolean;
  sessionId: number;
  soundEnabled: boolean;
  bestRecords: BestRecords;
  lastResult: GameResult | null;
  justMatchedIds: number[];

  startGame: (difficulty: Difficulty) => void;
  flipCard: (id: number) => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  backToMenu: () => void;
  toggleSound: () => void;
  tick: (deltaMs: number) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: "idle",
  difficulty: "easy",
  cards: [],
  flippedIds: [],
  moves: 0,
  matchedPairs: 0,
  elapsedMs: 0,
  isEvaluating: false,
  sessionId: 0,
  soundEnabled: loadSettings().soundEnabled,
  bestRecords: loadBestRecords(),
  lastResult: null,
  justMatchedIds: [],

  startGame: (difficulty) => {
    const deck = buildDeck(difficulty);
    set({
      phase: "playing",
      difficulty,
      cards: deck,
      flippedIds: [],
      moves: 0,
      matchedPairs: 0,
      elapsedMs: 0,
      isEvaluating: false,
      sessionId: get().sessionId + 1,
      lastResult: null,
      justMatchedIds: [],
    });
  },

  flipCard: (id) => {
    const state = get();
    if (state.phase !== "playing" || state.isEvaluating) return;
    if (state.flippedIds.length >= 2) return;

    const card = state.cards.find((c) => c.id === id);
    if (!card || card.isFlipped || card.isMatched) return;

    const newFlipped = [...state.flippedIds, id];
    const cards = state.cards.map((c) =>
      c.id === id ? { ...c, isFlipped: true } : c,
    );

    if (newFlipped.length < 2) {
      set({ cards, flippedIds: newFlipped });
      return;
    }

    // Two cards flipped — evaluate.
    const [aId, bId] = newFlipped;
    const cardA = cards.find((c) => c.id === aId)!;
    const cardB = cards.find((c) => c.id === bId)!;
    const matched = cardA.pattern === cardB.pattern;
    const moves = state.moves + 1;
    const session = state.sessionId;

    if (matched) {
      const matchedCards = cards.map((c) =>
        c.id === aId || c.id === bId ? { ...c, isMatched: true } : c,
      );
      const matchedPairs = state.matchedPairs + 1;
      const totalPairs = DIFFICULTY_CONFIGS[state.difficulty].pairs;
      const isWin = matchedPairs >= totalPairs;

      set({
        cards: matchedCards,
        flippedIds: [],
        moves,
        matchedPairs,
        justMatchedIds: [aId, bId],
      });

      // clear justMatched highlight shortly after
      window.setTimeout(() => {
        if (get().sessionId === session) {
          set({ justMatchedIds: [] });
        }
      }, 600);

      if (isWin) {
        finishGame(set, get, moves);
      }
      return;
    }

    // Mismatch — show both briefly, then flip back.
    set({ cards, flippedIds: newFlipped, moves, isEvaluating: true });
    window.setTimeout(() => {
      const cur = get();
      if (cur.sessionId !== session) return;
      const resetCards = cur.cards.map((c) =>
        newFlipped.includes(c.id) ? { ...c, isFlipped: false } : c,
      );
      set({ cards: resetCards, flippedIds: [], isEvaluating: false });
    }, 850);
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },

  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },

  restart: () => {
    get().startGame(get().difficulty);
  },

  backToMenu: () => {
    set({
      phase: "idle",
      cards: [],
      flippedIds: [],
      moves: 0,
      matchedPairs: 0,
      elapsedMs: 0,
      isEvaluating: false,
      sessionId: get().sessionId + 1,
      lastResult: null,
      justMatchedIds: [],
    });
  },

  toggleSound: () => {
    const soundEnabled = !get().soundEnabled;
    set({ soundEnabled });
    persistSettings({ soundEnabled });
  },

  tick: (deltaMs) => {
    if (get().phase !== "playing") return;
    set({ elapsedMs: get().elapsedMs + deltaMs });
  },
}));

function finishGame(
  set: (partial: Partial<GameState>) => void,
  get: () => GameState,
  moves: number,
) {
  const state = get();
  const time = state.elapsedMs;
  const prev = state.bestRecords[state.difficulty];
  const isTimeRecord = !prev || time < prev.bestTime;
  const isMovesRecord = !prev || moves < prev.bestMoves;

  let bestRecords = state.bestRecords;
  if (isTimeRecord || isMovesRecord || !prev) {
    const record: BestRecord = {
      bestTime: prev ? Math.min(prev.bestTime, time) : time,
      bestMoves: prev ? Math.min(prev.bestMoves, moves) : moves,
      date: new Date().toISOString(),
    };
    bestRecords = { ...state.bestRecords, [state.difficulty]: record };
    persistBestRecords(bestRecords);
  }

  const result: GameResult = {
    difficulty: state.difficulty,
    time,
    moves,
    isTimeRecord,
    isMovesRecord,
  };

  set({ phase: "won", lastResult: result, bestRecords });
}
