import classicFile from "@data/puzzles/classic.json";
import doubleFile from "@data/puzzles/double.json";
import practiceFile from "@data/puzzles/practice.json";
import type { GameMode, Puzzle } from "@/core/engine/types";
import { normalizeWord } from "@/core/dictionary/normalize";
import {
  formatDatePtBr,
  isValidDate,
  shiftDate,
  todayInSaoPaulo,
} from "@/core/time";

export interface PuzzleFile {
  generatedAt: string;
  seed: number;
  dictionaryVersion: string;
  rulesVersion: string;
  launchDate: string;
  lastPublicDate: string;
  puzzles: Puzzle[];
}

interface RawPuzzleFile {
  generatedAt: string;
  seed: number;
  dictionaryVersion: string;
  rulesVersion: string;
  launchDate: string;
  lastPublicDate: string;
  puzzles: Puzzle[];
}

function asFile(raw: unknown): PuzzleFile {
  const data = raw as RawPuzzleFile;
  return {
    generatedAt: data.generatedAt,
    seed: data.seed,
    dictionaryVersion: data.dictionaryVersion,
    rulesVersion: data.rulesVersion,
    launchDate: data.launchDate,
    lastPublicDate: data.lastPublicDate,
    puzzles: data.puzzles.map((puzzle) => ({
      ...puzzle,
      boards: puzzle.boards.map((board) => ({
        start: normalizeWord(board.start),
        target: normalizeWord(board.target),
      })),
    })),
  };
}

export const classic = asFile(classicFile);
export const double = asFile(doubleFile);
export const practice = asFile(practiceFile);

export const classicPuzzles = classic.puzzles;
export const doublePuzzles = double.puzzles;
export const practicePuzzles = practice.puzzles;

const classicByDate = new Map(classicPuzzles.map((puzzle) => [puzzle.date!, puzzle]));
const doubleByDate = new Map(doublePuzzles.map((puzzle) => [puzzle.date!, puzzle]));
const byId = new Map<string, Puzzle>();
for (const puzzle of [...classicPuzzles, ...doublePuzzles, ...practicePuzzles]) {
  byId.set(puzzle.id, puzzle);
}

export const FIRST_DATE = classic.launchDate;
export const LAST_DATE = classic.lastPublicDate;
export const PUZZLE_COUNT = classicPuzzles.length;

export { formatDatePtBr, isValidDate, shiftDate, todayInSaoPaulo };

export function getPuzzleById(id: string): Puzzle | null {
  return byId.get(id) ?? null;
}

export function getClassicByDate(date: string): Puzzle | null {
  return classicByDate.get(date) ?? null;
}

export function getDoubleByDate(date: string): Puzzle | null {
  return doubleByDate.get(date) ?? null;
}

/** Classic do dia; se a data estiver fora do catálogo, retorna null. */
export function getDailyPuzzle(date = todayInSaoPaulo()): Puzzle | null {
  return getClassicByDate(date);
}

export function getDailyDouble(date = todayInSaoPaulo()): Puzzle | null {
  return getDoubleByDate(date);
}

/** Perfect Switch deriva do Classic do dia: mesmo tabuleiro, orçamento exato. */
export function perfectOf(puzzle: Puzzle): Puzzle {
  return {
    ...puzzle,
    id: `perfect-${puzzle.id}`,
    mode: "perfect",
    moveLimit: puzzle.optimalMoves,
  };
}

export function getPerfectByDate(date = todayInSaoPaulo()): Puzzle | null {
  const base = getClassicByDate(date);
  return base ? perfectOf(base) : null;
}

export function getArchivedClassic(): Puzzle[] {
  return [...classicPuzzles].sort((a, b) => b.date!.localeCompare(a.date!));
}

export function getArchivedDouble(): Puzzle[] {
  return [...doublePuzzles].sort((a, b) => b.date!.localeCompare(a.date!));
}

export function practiceForLetters(letters: number): Puzzle[] {
  return practicePuzzles.filter((puzzle) => puzzle.letters === letters);
}

/** Escolhe um treino determinístico, sem repetir enquanto houver opções. */
export function pickPractice(options: {
  letters?: number;
  difficulty?: "easy" | "normal" | "hard";
  seed?: number;
} = {}): Puzzle {
  const { letters = 5, difficulty, seed = 0 } = options;
  let pool = practiceForLetters(letters);
  if (difficulty) pool = pool.filter((puzzle) => puzzle.difficulty === difficulty);
  if (pool.length === 0) pool = practicePuzzles;
  const index = Math.abs(Math.floor(seed)) % Math.max(1, pool.length);
  return pool[index]!;
}

export function isPlayableDate(date: string, today = todayInSaoPaulo()): boolean {
  return date >= FIRST_DATE && date <= today;
}

export function puzzleNumberForDate(date: string): number | null {
  return classicByDate.get(date)?.number ?? null;
}

export function modeLabel(mode: GameMode): string {
  switch (mode) {
    case "classic":
      return "Clássico";
    case "double":
      return "Double";
    case "perfect":
      return "Perfect";
    case "infinite":
      return "Infinite";
  }
}
