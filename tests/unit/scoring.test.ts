import { describe, expect, it } from "vitest";
import { calculateScore, resultEmoji, starsText } from "@/core/engine/scoring";
import {
  applyMove,
  createGame,
  finishGame,
  recordHint,
} from "@/core/engine/session";
import { LADDER_WORDS, makeDictionary, makePuzzle } from "./helpers";

const dict = makeDictionary(LADDER_WORDS);

function wonState(moves: string[], assisted = false) {
  let state = createGame(makePuzzle({ moveLimit: 6 }));
  for (const move of moves) state = applyMove(state, move, dict).state;
  if (assisted) state = recordHint(state);
  return state;
}

describe("calculateScore", () => {
  it("dá 3 estrelas na solução ótima", () => {
    const state = wonState(["caba", "cabo"]);
    const score = calculateScore(state);
    expect(score.stars).toBe(3);
    expect(score.perfect).toBe(true);
    expect(score.efficiency).toBe(1);
  });

  it("dá 2 estrelas até dois movimentos adicionais", () => {
    const state = wonState(["cava", "cata", "cato", "cabo"]);
    const score = calculateScore(state);
    expect(score.stars).toBe(2);
    expect(score.perfect).toBe(false);
  });

  it("dá 1 estrela acima disso", () => {
    const state = wonState(["cava", "cata", "cato", "cata", "caba", "cabo"]);
    const score = calculateScore(state);
    expect(score.stars).toBe(1);
  });

  it("partida assistida não conta como perfeita", () => {
    const state = wonState(["caba", "cabo"], true);
    const score = calculateScore(state);
    expect(score.assisted).toBe(true);
    expect(score.perfect).toBe(false);
    expect(score.stars).toBe(2);
  });

  it("derrota ou abandono vale zero estrelas", () => {
    const state = createGame(makePuzzle());
    expect(calculateScore(finishGame(state)).stars).toBe(0);
  });

  it("formata estrelas e emoji", () => {
    expect(starsText(3)).toBe("★★★");
    expect(starsText(2)).toBe("★★☆");
    expect(resultEmoji(3)).toBe("🟪");
    expect(resultEmoji(2)).toBe("🟨");
    expect(resultEmoji(1)).toBe("🟩");
  });
});
