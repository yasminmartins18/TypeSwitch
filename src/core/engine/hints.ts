import {
  changedIndex,
  normalizeWord,
} from "@/core/dictionary/normalize";
import type { Dictionary } from "@/core/dictionary/types";
import { bfs, getShortestDistance } from "@/core/graph/bfs";
import { currentWord, movesRemaining } from "./session";
import type { GameState } from "./types";

export type HintType = "position" | "letter" | "next-word";

export interface HintPosition {
  kind: "position";
  boardIndex: number;
  position: number;
  message: string;
}

export interface HintLetter {
  kind: "letter";
  boardIndex: number;
  position: number;
  letter: string;
  message: string;
}

export interface HintNextWord {
  kind: "next-word";
  boardIndex: number;
  word: string;
  message: string;
}

export interface HintImpossible {
  kind: "impossible";
  boardIndex: number;
  distance: number;
  remaining: number;
  message: string;
}

export interface HintDisabled {
  kind: "disabled";
  boardIndex: number;
  message: string;
}

export type Hint =
  | HintPosition
  | HintLetter
  | HintNextWord
  | HintImpossible
  | HintDisabled;

export interface WordCheck {
  ok: boolean;
  possible: boolean;
  distance: number;
  remainingAfter: number;
  message: string;
}

function disabled(state: GameState, message: string): HintDisabled {
  return { kind: "disabled", boardIndex: state.currentBoard, message };
}

export function getHint(
  state: GameState,
  dict: Dictionary,
  type: HintType,
): Hint {
  if (state.status !== "active") {
    return disabled(state, "A partida não está ativa.");
  }
  if (state.puzzle.mode === "perfect") {
    return disabled(state, "O modo Perfect Switch não oferece dicas.");
  }

  const board = state.boards[state.currentBoard];
  if (!board) return disabled(state, "Tabuleiro inválido.");
  if (board.solved) return disabled(state, "Este tabuleiro já foi resolvido.");

  const remaining = movesRemaining(state);
  const from = currentWord(state);
  const target = board.board.target;
  const result = bfs(from, target, dict, { maxDepth: remaining });

  if (!result) {
    const distance = getShortestDistance(from, target, dict);
    return {
      kind: "impossible",
      boardIndex: state.currentBoard,
      distance,
      remaining,
      message:
        distance === Number.POSITIVE_INFINITY
          ? "Não existe caminho entre esta palavra e o destino."
          : `Nem o melhor caminho cabe nos ${remaining} movimento(s) restante(s).`,
    };
  }

  if (result.path.length <= 1) {
    return disabled(state, "Você já está na palavra de destino.");
  }

  const next = result.path[1]!;
  const position = changedIndex(from, next);

  if (type === "position") {
    return {
      kind: "position",
      boardIndex: state.currentBoard,
      position,
      message: `Experimente mudar a posição ${position + 1}.`,
    };
  }

  if (type === "letter") {
    return {
      kind: "letter",
      boardIndex: state.currentBoard,
      position,
      letter: next[position]!,
      message: `A letra ${next[position]!.toUpperCase()} cabe na posição ${position + 1}.`,
    };
  }

  return {
    kind: "next-word",
    boardIndex: state.currentBoard,
    word: next,
    message: `Um próximo passo válido é ${next.toUpperCase()}.`,
  };
}

/**
 * Verifica se uma palavra ainda permite alcançar o destino com os movimentos
 * restantes. Usada pela dica de "essa palavra não leva a lugar nenhum".
 */
export function checkWord(
  state: GameState,
  input: string,
  dict: Dictionary,
): WordCheck {
  const remaining = movesRemaining(state);
  if (state.status !== "active") {
    return {
      ok: false,
      possible: false,
      distance: Number.POSITIVE_INFINITY,
      remainingAfter: remaining,
      message: "A partida não está ativa.",
    };
  }

  const word = normalizeWord(input);
  if (!dict.has(word)) {
    return {
      ok: false,
      possible: false,
      distance: Number.POSITIVE_INFINITY,
      remainingAfter: remaining,
      message: "Essa palavra não está no dicionário.",
    };
  }

  const board = state.boards[state.currentBoard];
  if (!board) {
    return {
      ok: false,
      possible: false,
      distance: Number.POSITIVE_INFINITY,
      remainingAfter: remaining,
      message: "Tabuleiro inválido.",
    };
  }

  const distance = getShortestDistance(word, board.board.target, dict);
  const remainingAfter = remaining - 1;
  const possible =
    Number.isFinite(distance) && distance > 0 && distance <= remainingAfter;

  return {
    ok: true,
    possible,
    distance,
    remainingAfter,
    message: possible
      ? `Ainda é possível: ${distance} movimento(s) até o destino.`
      : "Essa palavra não permite chegar ao destino com os movimentos restantes.",
  };
}

/** Só depois de derrota/desistência a solução completa é revelada. */
export function revealSolution(
  state: GameState,
  dict: Dictionary,
): string[] | null {
  if (state.status !== "lost" && state.status !== "abandoned") return null;
  const board = state.boards[state.currentBoard];
  if (!board) return null;
  const result = bfs(currentWord(state), board.board.target, dict);
  return result?.path ?? null;
}
