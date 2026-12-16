import type { GameState } from "./types";

export interface ScoreResult {
  stars: 0 | 1 | 2 | 3;
  perfect: boolean;
  assisted: boolean;
  movesSpent: number;
  optimalMoves: number;
  moveLimit: number;
  efficiency: number;
}

/**
 * 3 estrelas: solução ótima.
 * 2 estrelas: até dois movimentos adicionais.
 * 1 estrela: demais soluções dentro do limite.
 * Partida assistida nunca é uma vitória perfeita.
 */
export function calculateScore(state: GameState): ScoreResult {
  const optimal = state.puzzle.optimalMoves;
  const limit = state.puzzle.moveLimit;
  if (state.status !== "won") {
    return {
      stars: 0,
      perfect: false,
      assisted: state.assisted,
      movesSpent: state.movesSpent,
      optimalMoves: optimal,
      moveLimit: limit,
      efficiency: 0,
    };
  }

  let stars: 1 | 2 | 3 = 1;
  if (state.movesSpent <= optimal) stars = 3;
  else if (state.movesSpent <= optimal + 2) stars = 2;

  if (state.assisted && stars === 3) stars = 2;

  return {
    stars,
    perfect: state.movesSpent <= optimal && !state.assisted && stars === 3,
    assisted: state.assisted,
    movesSpent: state.movesSpent,
    optimalMoves: optimal,
    moveLimit: limit,
    efficiency: optimal / Math.max(1, state.movesSpent),
  };
}

export function starsText(stars: number): string {
  return "★".repeat(stars) + "☆".repeat(Math.max(0, 3 - stars));
}

export function resultEmoji(stars: number): string {
  return stars === 3 ? "🟪" : stars === 2 ? "🟨" : "🟩";
}
