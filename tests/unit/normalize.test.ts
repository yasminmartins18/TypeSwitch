import { describe, expect, it } from "vitest";
import {
  changedIndex,
  hammingDistance,
  isWordShape,
  normalizeWord,
} from "@/core/dictionary/normalize";

describe("normalizeWord", () => {
  it("remove acentos e cedilha", () => {
    expect(normalizeWord("AÇÃO")).toBe("acao");
    expect(normalizeWord("avô")).toBe("avo");
    expect(normalizeWord("ÍNDIO")).toBe("indio");
    expect(normalizeWord("pão")).toBe("pao");
    expect(normalizeWord("café")).toBe("cafe");
  });

  it("é idempotente", () => {
    for (const word of ["AÇÃO", "avô", "café", "ABACAXI", "pão"]) {
      const once = normalizeWord(word);
      expect(normalizeWord(once)).toBe(once);
    }
  });

  it("mantém apenas letras e hífen não é removido silenciosamente", () => {
    expect(isWordShape("casa", 4)).toBe(true);
    expect(isWordShape("casa", 5)).toBe(false);
    expect(isWordShape("ca-sa", 5)).toBe(false);
    expect(isWordShape("ca sa", 5)).toBe(false);
  });
});

describe("hammingDistance", () => {
  it("conta posições diferentes", () => {
    expect(hammingDistance("cata", "cata")).toBe(0);
    expect(hammingDistance("cata", "caba")).toBe(1);
    expect(hammingDistance("cata", "cabo")).toBe(2);
    expect(hammingDistance("cata", "zebu")).toBe(4);
  });

  it("considera diferença de tamanho", () => {
    expect(hammingDistance("casa", "casal")).toBe(1);
  });
});

describe("changedIndex", () => {
  it("encontra a única posição alterada", () => {
    expect(changedIndex("cata", "caba")).toBe(2);
    expect(changedIndex("cata", "cata")).toBe(-1);
    expect(changedIndex("cata", "cabo")).toBe(-1);
    expect(changedIndex("cata", "catas")).toBe(-1);
  });
});
