import { describe, expect, it } from "vitest";
import {
  applyMove,
  createGame,
  recordHint,
} from "@/core/engine/session";
import { checkWord, getHint, revealSolution } from "@/core/engine/hints";
import { LADDER_WORDS, makeDictionary, makePuzzle } from "./helpers";

const dict = makeDictionary(LADDER_WORDS);

describe("dicas", () => {
  it("informa uma posição alterável", () => {
    const hint = getHint(createGame(makePuzzle()), dict, "position");
    expect(hint.kind).toBe("position");
    if (hint.kind === "position") {
      expect(hint.position).toBeGreaterThanOrEqual(0);
      expect(hint.position).toBeLessThan(4);
    }
  });

  it("revela uma próxima palavra válida", () => {
    const hint = getHint(createGame(makePuzzle()), dict, "next-word");
    expect(hint.kind).toBe("next-word");
    if (hint.kind === "next-word") {
      expect(dict.has(hint.word)).toBe(true);
      expect(["caba", "cato"]).toContain(hint.word);
    }
  });

  it("calcula a letra a partir do caminho atual", () => {
    let state = createGame(makePuzzle());
    state = applyMove(state, "caba", dict).state;
    const hint = getHint(state, dict, "letter");
    expect(hint.kind).toBe("letter");
    if (hint.kind === "letter") {
      expect(hint.position).toBe(3);
      expect(hint.letter).toBe("o");
    }
  });

  it("não oferece dicas no modo perfect", () => {
    const hint = getHint(createGame(makePuzzle({ mode: "perfect" })), dict, "position");
    expect(hint.kind).toBe("disabled");
  });

  it("avisa quando nem o melhor caminho cabe no orçamento", () => {
    const state = createGame(makePuzzle({ moveLimit: 1 }));
    const hint = getHint(state, dict, "position");
    expect(hint.kind).toBe("impossible");
    if (hint.kind === "impossible") {
      expect(hint.distance).toBe(2);
      expect(hint.message).toContain("movimento");
    }
  });

  it("checa se uma palavra ainda leva ao destino", () => {
    const state = createGame(makePuzzle());
    const good = checkWord(state, "caba", dict);
    expect(good.ok).toBe(true);
    expect(good.possible).toBe(true);
    expect(good.distance).toBe(1);

    const bad = checkWord(state, "zzzz", dict);
    expect(bad.ok).toBe(false);
    expect(bad.possible).toBe(false);
  });

  it("só revela a solução após derrota ou desistência", () => {
    const active = createGame(makePuzzle());
    expect(revealSolution(active, dict)).toBeNull();

    let state = createGame(makePuzzle({ moveLimit: 1 }));
    state = applyMove(state, "caba", dict).state;
    expect(state.status).toBe("lost");
    expect(revealSolution(state, dict)).toEqual(["caba", "cabo"]);
  });

  it("registrar dica não altera o tabuleiro", () => {
    const state = recordHint(createGame(makePuzzle()));
    expect(state.boards[0]!.words).toEqual(["cata"]);
  });
});
