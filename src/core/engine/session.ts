import {
  changedIndex,
  isWordShape,
  normalizeWord,
} from "@/core/dictionary/normalize";
import type { Dictionary } from "@/core/dictionary/types";
import type {
  GameState,
  MoveErrorCode,
  MoveValidation,
  Puzzle,
} from "./types";
import { MOVE_ERROR_MESSAGES } from "./types";

export interface CreateGameOptions {
  now?: number;
  sessionId?: string;
}

export function createGame(puzzle: Puzzle, options: CreateGameOptions = {}): GameState {
  const now = options.now ?? Date.now();
  return {
    id: options.sessionId ?? `${puzzle.mode}:${puzzle.id}:${now}`,
    puzzle,
    boards: puzzle.boards.map((board) => ({
      board,
      words: [board.start],
      solved: board.start === board.target,
    })),
    currentBoard: 0,
    movesSpent: 0,
    hintsUsed: 0,
    history: [],
    status: "active",
    assisted: false,
    startedAt: now,
  };
}

export function currentWord(state: GameState, boardIndex = state.currentBoard): string {
  const board = state.boards[boardIndex];
  if (!board) return "";
  return board.words[board.words.length - 1] ?? board.board.start;
}

export function movesRemaining(state: GameState): number {
  return Math.max(0, state.puzzle.moveLimit - state.movesSpent);
}

export function allSolved(state: GameState): boolean {
  return state.boards.every((board) => board.solved);
}

export function isWon(state: GameState): boolean {
  return state.status === "won";
}

export function fail(code: MoveErrorCode): MoveValidation {
  return { ok: false, code, message: MOVE_ERROR_MESSAGES[code] };
}

export function validateMove(
  state: GameState,
  input: string,
  dict: Dictionary,
  boardIndex = state.currentBoard,
): MoveValidation {
  if (state.status !== "active") return fail("GAME_NOT_ACTIVE");

  const board = state.boards[boardIndex];
  if (!board) return fail("INVALID_BOARD");

  const word = normalizeWord(input);
  if (!isWordShape(word, state.puzzle.letters)) {
    return fail(/^[a-z]*$/.test(word) ? "INVALID_LENGTH" : "INVALID_CHARACTERS");
  }

  const from = currentWord(state, boardIndex);
  if (word === from) return fail("SAME_WORD");

  const index = changedIndex(from, word);
  if (index < 0) return fail("MULTIPLE_CHANGES");

  if (!dict.has(word)) return fail("NOT_IN_DICTIONARY");
  if (state.movesSpent >= state.puzzle.moveLimit) return fail("NO_MOVES_LEFT");
  if (board.solved) return fail("BOARD_SOLVED");

  return { ok: true, word, changedIndex: index };
}

export interface ApplyMoveResult {
  ok: boolean;
  state: GameState;
  validation?: MoveValidation;
}

export function applyMove(
  state: GameState,
  input: string,
  dict: Dictionary,
  options: { now?: number; boardIndex?: number } = {},
): ApplyMoveResult {
  const boardIndex = options.boardIndex ?? state.currentBoard;
  const validation = validateMove(state, input, dict, boardIndex);
  if (!validation.ok) return { ok: false, state, validation };

  const now = options.now ?? Date.now();
  const boards = state.boards.map((board, index) => {
    if (index !== boardIndex) return board;
    const words = [...board.words, validation.word];
    return {
      ...board,
      words,
      solved: validation.word === board.board.target,
    };
  });

  const movesSpent = state.movesSpent + 1;
  const historyEntry = {
    kind: "move" as const,
    boardIndex,
    from: currentWord(state, boardIndex),
    to: validation.word,
    changedIndex: validation.changedIndex,
    movesSpentAfter: movesSpent,
    at: now,
  };

  const next: GameState = {
    ...state,
    boards,
    movesSpent,
    history: [...state.history, historyEntry],
  };

  const solved = boards.every((board) => board.solved);
  if (solved) {
    return {
      ok: true,
      state: { ...next, status: "won", finishedAt: now },
      validation,
    };
  }

  if (movesSpent >= state.puzzle.moveLimit) {
    return {
      ok: true,
      state: { ...next, status: "lost", finishedAt: now },
      validation,
    };
  }

  const justSolved = boards[boardIndex]?.solved === true;
  const nextUnsolved = boards.findIndex((board) => !board.solved);
  const currentBoard =
    justSolved && nextUnsolved >= 0 ? nextUnsolved : state.currentBoard;
  return {
    ok: true,
    state: { ...next, currentBoard },
    validation,
  };
}

export function undoMove(
  state: GameState,
  options: { now?: number; boardIndex?: number } = {},
): ApplyMoveResult {
  if (state.status !== "active") {
    return {
      ok: false,
      state,
      validation: fail("GAME_NOT_ACTIVE"),
    };
  }

  const boardIndex = options.boardIndex ?? state.currentBoard;
  const board = state.boards[boardIndex];
  if (!board || board.words.length <= 1) {
    return { ok: false, state, validation: fail("NOTHING_TO_UNDO") };
  }

  const now = options.now ?? Date.now();
  const words = board.words.slice(0, -1);
  const from = board.words[board.words.length - 1]!;
  const to = words[words.length - 1]!;
  const index = changedIndex(to, from);

  // No modo oficial, desfazer não devolve o movimento consumido.
  const refund = state.puzzle.mode === "infinite" ? 1 : 0;
  const movesSpent = Math.max(0, state.movesSpent - refund);

  const boards = state.boards.map((item, index_) =>
    index_ === boardIndex
      ? { ...item, words, solved: to === item.board.target }
      : item,
  );

  return {
    ok: true,
    state: {
      ...state,
      boards,
      movesSpent,
      currentBoard: boardIndex,
      history: [
        ...state.history,
        {
          kind: "undo",
          boardIndex,
          from,
          to,
          changedIndex: index,
          movesSpentAfter: movesSpent,
          at: now,
        },
      ],
    },
  };
}

export function selectBoard(state: GameState, boardIndex: number): GameState {
  if (boardIndex < 0 || boardIndex >= state.boards.length) return state;
  return { ...state, currentBoard: boardIndex };
}

export function recordHint(state: GameState): GameState {
  return {
    ...state,
    hintsUsed: state.hintsUsed + 1,
    assisted: true,
  };
}

export function finishGame(state: GameState, now = Date.now()): GameState {
  if (state.status !== "active") return state;
  return { ...state, status: "abandoned", finishedAt: now };
}

export function progress(state: GameState): number {
  const solved = state.boards.filter((board) => board.solved).length;
  return solved / Math.max(1, state.boards.length);
}
