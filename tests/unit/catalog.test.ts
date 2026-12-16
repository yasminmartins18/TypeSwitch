import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FIRST_DATE,
  LAST_DATE,
  PUZZLE_COUNT,
  classicPuzzles,
  doublePuzzles,
  getClassicByDate,
  getDailyPuzzle,
  getPerfectByDate,
  practicePuzzles,
  shiftDate,
  todayInSaoPaulo,
} from "@/core/puzzle/catalog";
import { dictionaryFor } from "@/core/dictionary/pt-br";
import { bfs, countShortestPaths } from "@/core/graph/bfs";
import { WordGraph } from "@/core/graph/graph";
import { hammingDistance } from "@/core/dictionary/normalize";

interface SolutionBoard {
  start: string;
  target: string;
  path: string[];
  distance: number;
  pathCount: string;
  pathCountCapped: boolean;
}

interface SolutionRecord {
  puzzleId: string;
  boards: SolutionBoard[];
}

const solutionsFile = resolve(import.meta.dirname, "../../data/puzzles/private/solutions.json");
const solutions: Record<string, SolutionRecord> | undefined = existsSync(solutionsFile)
  ? JSON.parse(readFileSync(solutionsFile, "utf8"))
  : undefined;
const publicPuzzles = [...classicPuzzles, ...doublePuzzles, ...practicePuzzles];

describe("catálogo público", () => {
  it("tem 120 desafios clássicos e 120 doubles", () => {
    expect(PUZZLE_COUNT).toBe(120);
    expect(classicPuzzles).toHaveLength(120);
    expect(doublePuzzles).toHaveLength(120);
    expect(practicePuzzles.length).toBeGreaterThanOrEqual(60);
  });

  it("cobre 120 dias consecutivos", () => {
    expect(classicPuzzles[0]!.date).toBe(FIRST_DATE);
    expect(classicPuzzles[classicPuzzles.length - 1]!.date).toBe(LAST_DATE);
    for (let i = 0; i < classicPuzzles.length; i += 1) {
      expect(classicPuzzles[i]!.date).toBe(shiftDate(FIRST_DATE, i));
      expect(classicPuzzles[i]!.number).toBe(i + 1);
    }
  });

  it("não expõe desafios futuros", () => {
    const today = todayInSaoPaulo();
    for (const puzzle of classicPuzzles) {
      expect(puzzle.date! <= today).toBe(true);
    }
  });

  it("não contém soluções nos arquivos públicos", () => {
    for (const puzzle of publicPuzzles) {
      expect(JSON.stringify(puzzle)).not.toMatch(/"(?:path|shortestPath)":/);
    }
  });

  it("tem data única e id único", () => {
    const dates = new Set(classicPuzzles.map((puzzle) => puzzle.date));
    const ids = new Set(classicPuzzles.map((puzzle) => puzzle.id));
    expect(dates.size).toBe(classicPuzzles.length);
    expect(ids.size).toBe(classicPuzzles.length);
  });

  it("Double acompanha o calendário clássico", () => {
    expect(doublePuzzles).toHaveLength(120);
    for (const puzzle of doublePuzzles) {
      expect(classicPuzzles.some((classic) => classic.date === puzzle.date)).toBe(
        true,
      );
      expect(puzzle.boards).toHaveLength(2);
    }
  });

  it("Perfect deriva do Classic com orçamento exato", () => {
    const date = FIRST_DATE;
    const perfect = getPerfectByDate(date);
    const classic = getClassicByDate(date);
    expect(perfect).not.toBeNull();
    expect(perfect!.moveLimit).toBe(classic!.optimalMoves);
    expect(perfect!.mode).toBe("perfect");
    expect(perfect!.boards).toEqual(classic!.boards);
  });

  it("o dia de hoje resolve para o último desafio do catálogo", () => {
    const today = todayInSaoPaulo();
    const daily = getDailyPuzzle(today);
    if (today > LAST_DATE) {
      expect(daily).toBeNull();
    } else {
      expect(daily?.date).toBe(today);
    }
  });
});

describe("caminhos mínimos do catálogo público", () => {
  const graphs = new Map<number, WordGraph>();

  it.each(publicPuzzles)("valida caminhos, contagens e limite de $id", (puzzle) => {
    const dictionary = dictionaryFor(puzzle.letters);
    let graph = graphs.get(puzzle.letters);
    if (!graph) {
      graph = new WordGraph(dictionary.accepted);
      graphs.set(puzzle.letters, graph);
    }

    const solution = solutions?.[puzzle.id];
    if (solutions) {
      expect(solution?.puzzleId).toBe(puzzle.id);
      expect(solution!.boards).toHaveLength(puzzle.boards.length);
    }

    let totalMoves = 0;
    for (const [index, { start, target }] of puzzle.boards.entries()) {
      const result = bfs(start, target, dictionary);
      expect(result).not.toBeNull();
      const { path, distance } = result!;
      totalMoves += distance;

      const count = countShortestPaths(start, target, graph);
      expect(count.distance).toBe(distance);
      expect(count.count).toBeGreaterThan(0n);
      expect(countShortestPaths(target, start, graph)).toEqual(count);

      const paths = [path];
      if (solution) {
        const saved = solution.boards[index]!;
        expect(saved).toMatchObject({
          start, target, distance,
          pathCount: count.count.toString(),
          pathCountCapped: count.capped,
        });
        paths.push(saved.path);
      }
      for (const words of paths) {
        expect(words).toHaveLength(distance + 1);
        expect(words[0]).toBe(start);
        expect(words.at(-1)).toBe(target);
        for (const [i, word] of words.entries()) {
          expect(dictionary.has(word)).toBe(true);
          if (i > 0) expect(hammingDistance(words[i - 1]!, word)).toBe(1);
        }
      }
    }
    expect(totalMoves).toBe(puzzle.optimalMoves);
    expect(totalMoves).toBeLessThanOrEqual(puzzle.moveLimit);
  });
});
