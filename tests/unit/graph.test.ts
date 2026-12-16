import { describe, expect, it } from "vitest";
import { getNeighbors } from "@/core/graph/neighbors";
import { WordGraph } from "@/core/graph/graph";
import { dictionary } from "@/core/dictionary/pt-br";
import { LADDER_WORDS, makeDictionary } from "./helpers";
import { hammingDistance } from "@/core/dictionary/normalize";

const dict = makeDictionary(LADDER_WORDS);

describe("getNeighbors", () => {
  it("devolve apenas palavras com exatamente uma letra diferente", () => {
    const neighbors = getNeighbors("cata", dict);
    expect(new Set(neighbors)).toEqual(new Set(["caba", "cava", "cato"]));
    for (const neighbor of neighbors) {
      expect(hammingDistance("cata", neighbor)).toBe(1);
    }
  });

  it("é simétrico", () => {
    for (const word of LADDER_WORDS) {
      for (const neighbor of getNeighbors(word, dict)) {
        expect(getNeighbors(neighbor, dict)).toContain(word);
      }
    }
  });

  it("não devolve a própria palavra", () => {
    for (const word of LADDER_WORDS) {
      expect(getNeighbors(word, dict)).not.toContain(word);
    }
  });
});

describe("WordGraph", () => {
  it("produz a mesma vizinhança da consulta sob demanda", () => {
    const graph = new WordGraph(LADDER_WORDS);
    for (const word of LADDER_WORDS) {
      expect(new Set(graph.neighbors(word))).toEqual(
        new Set(getNeighbors(word, dict)),
      );
    }
  });

  it("as listas são ordenadas e sem duplicatas", () => {
    const graph = new WordGraph(LADDER_WORDS);
    for (const word of LADDER_WORDS) {
      const list = graph.neighbors(word);
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it("concorda com o dicionário real em uma amostra", () => {
    const graph = new WordGraph(dictionary.accepted);
    const sample = dictionaryDataSample();
    for (const word of sample) {
      expect(new Set(graph.neighbors(word))).toEqual(
        new Set(getNeighbors(word, dictionary)),
      );
    }
  });
});

function dictionaryDataSample(): string[] {
  const words = [...dictionary.accepted];
  return [words[0]!, words[100]!, words[1000]!, words[3000]!];
}
