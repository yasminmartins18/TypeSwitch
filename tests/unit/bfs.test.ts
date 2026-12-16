import { describe, expect, it } from "vitest";
import {
  bfs,
  bidirectionalBfs,
  countShortestPaths,
  getDistances,
  getReachable,
  getShortestDistance,
} from "@/core/graph/bfs";
import { LADDER_WORDS, makeDictionary } from "./helpers";
import { hammingDistance } from "@/core/dictionary/normalize";

const dict = makeDictionary(LADDER_WORDS);

function expectValidPath(path: string[], start: string, target: string) {
  expect(path[0]).toBe(start);
  expect(path[path.length - 1]).toBe(target);
  for (let i = 0; i < path.length - 1; i += 1) {
    expect(hammingDistance(path[i]!, path[i + 1]!)).toBe(1);
    expect(dict.has(path[i + 1]!)).toBe(true);
  }
}

describe("bfs", () => {
  it("encontra o caminho mínimo", () => {
    const result = bfs("cata", "cabo", dict);
    expect(result).not.toBeNull();
    expect(result!.distance).toBe(2);
    expectValidPath(result!.path, "cata", "cabo");
  });

  it("retorna caminho trivial para a mesma palavra", () => {
    expect(bfs("cata", "cata", dict)).toEqual({
      distance: 0,
      path: ["cata"],
      visited: 1,
    });
  });

  it("retorna null para palavra fora do dicionário", () => {
    expect(bfs("cata", "zzzz", dict)).toBeNull();
    expect(bfs("zzzz", "cata", dict)).toBeNull();
  });

  it("respeita maxDepth", () => {
    expect(bfs("cata", "cabo", dict, { maxDepth: 1 })).toBeNull();
    expect(bfs("cata", "cabo", dict, { maxDepth: 2 })?.distance).toBe(2);
  });

  it("concorda com o BFS bidirecional", () => {
    for (const start of LADDER_WORDS) {
      for (const target of LADDER_WORDS) {
        const plain = bfs(start, target, dict);
        const both = bidirectionalBfs(start, target, dict);
        if (!plain) {
          expect(both).toBeNull();
          continue;
        }
        expect(both).not.toBeNull();
        expect(both!.distance).toBe(plain.distance);
        expectValidPath(both!.path, start, target);
      }
    }
  });
});

describe("distâncias e caminhos", () => {
  it("calcula distâncias a partir de uma palavra", () => {
    const distances = getDistances("cata", dict);
    expect(distances.get("cata")).toBe(0);
    expect(distances.get("caba")).toBe(1);
    expect(distances.get("cava")).toBe(1);
    expect(distances.get("cabo")).toBe(2);
  });

  it("getReachable inclui o próprio nó e exclui outros componentes", () => {
    expect(new Set(getReachable("cata", dict))).toEqual(
      new Set(["cata", "caba", "cato", "cava", "cabo"]),
    );
  });

  it("conta os dois caminhos mínimos de cata até cabo", () => {
    const result = countShortestPaths("cata", "cabo", dict);
    expect(result.distance).toBe(2);
    expect(result.count).toBe(2n);
    expect(result.capped).toBe(false);
  });

  it("conta 1 caminho quando start = target", () => {
    expect(countShortestPaths("cata", "cata", dict).count).toBe(1n);
  });

  it("retorna infinito para componentes separados", () => {
    const split = makeDictionary(["cata", "caba", "zebu", "zebo"]);
    expect(getShortestDistance("cata", "zebu", split)).toBe(
      Number.POSITIVE_INFINITY,
    );
    expect(countShortestPaths("cata", "zebu", split).count).toBe(0n);
  });
});
