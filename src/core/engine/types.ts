import type { Difficulty } from "@/core/graph/difficulty";

export type GameMode = "classic" | "perfect" | "infinite" | "double";
export type GameStatus = "active" | "won" | "lost" | "abandoned";

export interface PuzzleBoard {
  start: string;
  target: string;
}

export interface Puzzle {
  id: string;
  number: number;
  mode: GameMode;
  letters: number;
  boards: PuzzleBoard[];
  moveLimit: number;
  optimalMoves: number;
  difficulty: Difficulty;
  difficultyScore?: number;
  date?: string;
  dictionaryVersion: string;
  rulesVersion: string;
}

export interface BoardState {
  board: PuzzleBoard;
  words: string[];
  solved: boolean;
}

export interface HistoryEntry {
  kind: "move" | "undo";
  boardIndex: number;
  from: string;
  to: string;
  changedIndex: number;
  movesSpentAfter: number;
  at: number;
}

export interface GameState {
  id: string;
  puzzle: Puzzle;
  boards: BoardState[];
  currentBoard: number;
  movesSpent: number;
  hintsUsed: number;
  history: HistoryEntry[];
  status: GameStatus;
  assisted: boolean;
  startedAt: number;
  finishedAt?: number;
}

export type MoveErrorCode =
  | "GAME_NOT_ACTIVE"
  | "INVALID_LENGTH"
  | "INVALID_CHARACTERS"
  | "SAME_WORD"
  | "MULTIPLE_CHANGES"
  | "NOT_IN_DICTIONARY"
  | "NO_MOVES_LEFT"
  | "BOARD_SOLVED"
  | "INVALID_BOARD"
  | "NOTHING_TO_UNDO";

export interface MoveSuccess {
  ok: true;
  word: string;
  changedIndex: number;
}

export interface MoveFailure {
  ok: false;
  code: MoveErrorCode;
  message: string;
}

export type MoveValidation = MoveSuccess | MoveFailure;

export const MOVE_ERROR_MESSAGES: Record<MoveErrorCode, string> = {
  GAME_NOT_ACTIVE: "Esta partida já terminou.",
  INVALID_LENGTH: "A palavra precisa ter o mesmo número de letras.",
  INVALID_CHARACTERS: "Use apenas letras de A a Z.",
  SAME_WORD: "Essa é a palavra atual. Troque uma letra.",
  MULTIPLE_CHANGES: "Mude exatamente uma letra por movimento.",
  NOT_IN_DICTIONARY: "Essa palavra não está no dicionário do TypeSwitch.",
  NO_MOVES_LEFT: "Você esgotou os movimentos desta partida.",
  BOARD_SOLVED: "Este tabuleiro já foi resolvido.",
  INVALID_BOARD: "Tabuleiro inválido.",
  NOTHING_TO_UNDO: "Não há jogada para desfazer.",
};

export function isOfficialMode(mode: GameMode): boolean {
  return mode !== "infinite";
}
