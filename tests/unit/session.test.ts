import { describe, expect, it } from "vitest";
import {
  applyMove,
  allSolved,
  createGame,
  currentWord,
  finishGame,
  movesRemaining,
  recordHint,
  selectBoard,
  undoMove,
  validateMove,
} from "@/core/engine/session";
import { LADDER_WORDS, makeDictionary, makePuzzle } from "./helpers";

const dict = makeDictionary(LADDER_WORDS);

describe("criação e movimentos", () => {
  it("inicia uma partida com uma palavra", () => {
    const state = createGame(makePuzzle(), { now: 1000 });
    expect(currentWord(state)).toBe("cata");
    expect(state.status).toBe("active");
    expect(state.movesSpent).toBe(0);
    expect(movesRemaining(state)).toBe(4);
    expect(allSolved(state)).toBe(false);
  });

  it("aceita uma letra com acento normalizando", () => {
    const state = createGame(makePuzzle());
    const result = applyMove(state, "CÁBA", dict);
    expect(result.ok).toBe(true);
    expect(currentWord(result.state)).toBe("caba");
  });

  it("rejeita palavra com duas alterações", () => {
    const state = createGame(makePuzzle());
    const result = applyMove(state, "cabo", dict);
    expect(result.ok).toBe(false);
    expect(result.validation?.ok).toBe(false);
    if (result.validation && !result.validation.ok) {
      expect(result.validation.code).toBe("MULTIPLE_CHANGES");
    }
  });

  it("rejeita palavra fora do dicionário", () => {
    const state = createGame(makePuzzle());
    const result = applyMove(state, "caxa", dict);
    expect(result.ok).toBe(false);
    if (result.validation && !result.validation.ok) {
      expect(result.validation.code).toBe("NOT_IN_DICTIONARY");
    }
  });

  it("rejeita palavra com tamanho diferente", () => {
    const state = createGame(makePuzzle());
    const validation = validateMove(state, "catas", dict);
    expect(validation.ok).toBe(false);
    if (!validation.ok) expect(validation.code).toBe("INVALID_LENGTH");
  });

  it("vence ao alcançar o destino", () => {
    const state = createGame(makePuzzle());
    const first = applyMove(state, "caba", dict);
    expect(first.ok).toBe(true);
    expect(first.state.status).toBe("active");
    const second = applyMove(first.state, "cabo", dict);
    expect(second.ok).toBe(true);
    expect(second.state.status).toBe("won");
    expect(allSolved(second.state)).toBe(true);
    expect(second.state.movesSpent).toBe(2);
  });

  it("perde ao esgotar o limite", () => {
    const state = createGame(makePuzzle({ moveLimit: 1 }));
    const result = applyMove(state, "caba", dict);
    expect(result.state.status).toBe("lost");
    expect(movesRemaining(result.state)).toBe(0);
    expect(validateMove(result.state, "cabo", dict).ok).toBe(false);
  });
});

describe("desfazer", () => {
  it("no modo oficial não devolve o movimento", () => {
    const state = createGame(makePuzzle());
    const moved = applyMove(state, "caba", dict);
    const undone = undoMove(moved.state);
    expect(undone.ok).toBe(true);
    expect(currentWord(undone.state)).toBe("cata");
    expect(undone.state.movesSpent).toBe(1);
  });

  it("no infinite devolve o movimento", () => {
    const state = createGame(makePuzzle({ mode: "infinite" }));
    const moved = applyMove(state, "caba", dict);
    const undone = undoMove(moved.state);
    expect(undone.state.movesSpent).toBe(0);
  });

  it("não permite desfazer sem jogadas", () => {
    const state = createGame(makePuzzle());
    const result = undoMove(state);
    expect(result.ok).toBe(false);
    if (result.validation && !result.validation.ok) {
      expect(result.validation.code).toBe("NOTHING_TO_UNDO");
    }
  });
});

describe("Double Switch", () => {
  const puzzle = makePuzzle({
    mode: "double",
    boards: [
      { start: "cata", target: "cabo" },
      { start: "cato", target: "cava" },
    ],
    moveLimit: 5,
    optimalMoves: 4,
  });

  it("compartilha o orçamento e troca de tabuleiro ao resolver", () => {
    let state = createGame(puzzle);
    state = applyMove(state, "caba", dict).state;
    expect(currentWord(state)).toBe("caba");
    expect(state.currentBoard).toBe(0);

    state = applyMove(state, "cabo", dict).state;
    expect(state.boards[0]!.solved).toBe(true);
    expect(state.currentBoard).toBe(1);
    expect(state.movesSpent).toBe(2);

    const manual = selectBoard(state, 0);
    expect(manual.currentBoard).toBe(0);
    expect(manual.movesSpent).toBe(2);
  });

  it("vence quando os dois tabuleiros são resolvidos", () => {
    let state = createGame(puzzle);
    state = applyMove(state, "caba", dict).state;
    state = applyMove(state, "cabo", dict).state;
    state = applyMove(state, "cata", dict).state;
    state = applyMove(state, "cava", dict).state;
    expect(state.boards[1]!.solved).toBe(true);
    expect(state.status).toBe("won");
  });
});

describe("dicas e abandono", () => {
  it("registra uso de dica e marca a partida como assistida", () => {
    const state = recordHint(createGame(makePuzzle()));
    expect(state.hintsUsed).toBe(1);
    expect(state.assisted).toBe(true);
  });

  it("abandona apenas partidas ativas", () => {
    const state = createGame(makePuzzle());
    const finished = finishGame(state, 500);
    expect(finished.status).toBe("abandoned");
    expect(finishGame(finished, 600).status).toBe("abandoned");
  });
});
