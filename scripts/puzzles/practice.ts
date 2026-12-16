/**
 * Expande o catálogo de treino para 4, 6 e 7 letras.
 *
 * O Classic continua exclusivamente de 5 letras. Este script usa os mesmos
 * grafos versionados, valida cada caminho com BFS e anexa os novos treinos aos
 * arquivos públicos/privados sem tocar nos desafios diários existentes.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { dictionaryFor } from "../../src/core/dictionary/pt-br";
import type { Dictionary } from "../../src/core/dictionary/types";
import { WordGraph } from "../../src/core/graph/graph";
import { bfs, countShortestPaths } from "../../src/core/graph/bfs";
import type { Difficulty } from "../../src/core/graph/difficulty";
import type { Puzzle } from "../../src/core/engine/types";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const PRACTICE_FILE = resolve(ROOT, "data/puzzles/practice.json");
const SOLUTIONS_FILE = resolve(ROOT, "data/puzzles/private/solutions.json");
const REPORT = resolve(ROOT, "docs/reports/PRACTICE_MULTILENGTH.md");
const SEED = 20260819;
const RULES_VERSION = "1.0.0";
const PER_LENGTH = 30;

type Candidate = {
  start: string;
  target: string;
  distance: number;
  path: string[];
  score: number;
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const out = [...values];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

function preferredRatio(path: string[], dict: Dictionary): number {
  const inner = path.slice(1, -1);
  if (inner.length === 0) return 1;
  return inner.filter((word) => dict.isPreferred(word)).length / inner.length;
}

function generateFor(letters: number, random: () => number): Puzzle[] {
  const dict = dictionaryFor(letters);
  const graph = new WordGraph(dict.accepted);
  const starts = shuffle(
    [...dict.puzzleWords].filter((word) => dict.frequencyOf(word) > 0),
    random,
  );

  const candidates: Candidate[] = [];
  for (const start of starts) {
    if (candidates.length >= 1200) break;
    if (dict.isAmbiguous(start)) continue;
    const distances = new Map<string, number>([[start, 0]]);
    const parents = new Map<string, string | null>([[start, null]]);
    const queue = [start];
    let head = 0;
    while (head < queue.length) {
      const node = queue[head]!;
      head += 1;
      const depth = distances.get(node)!;
      if (depth >= 5) continue;
      for (const next of graph.neighbors(node)) {
        if (distances.has(next)) continue;
        distances.set(next, depth + 1);
        parents.set(next, node);
        queue.push(next);
      }
    }
    const local: Candidate[] = [];
    for (const [target, distance] of distances) {
      if (target === start || distance < 3 || distance > 5) continue;
      if (!dict.isPuzzleWord(target) || dict.isAmbiguous(target)) continue;
      const path: string[] = [];
      let node: string | null | undefined = target;
      while (node !== null && node !== undefined) {
        path.push(node);
        node = parents.get(node);
      }
      path.reverse();
      const ratio = preferredRatio(path, dict);
      if (ratio < 0.4) continue;
      const freqs =
        Math.log10(dict.frequencyOf(start) + 1) +
        Math.log10(dict.frequencyOf(target) + 1);
      local.push({
        start,
        target,
        distance,
        path,
        score: ratio * 4 + freqs - Math.abs(distance - 4) * 0.3,
      });
    }
    local.sort((a, b) => b.score - a.score);
    candidates.push(...local.slice(0, 8));
    if (candidates.length >= 600) break;
  }

  candidates.sort((a, b) => b.score - a.score);
  const selected: Candidate[] = [];
  const usedStarts = new Set<string>();
  const usedTargets = new Set<string>();
  for (const candidate of candidates) {
    if (selected.length >= PER_LENGTH) break;
    if (usedStarts.has(candidate.start) || usedTargets.has(candidate.target)) {
      continue;
    }
    const solution = bfs(candidate.start, candidate.target, graph);
    if (!solution || solution.distance !== candidate.distance) continue;
    selected.push(candidate);
    usedStarts.add(candidate.start);
    usedTargets.add(candidate.target);
  }
  if (selected.length < PER_LENGTH) {
    throw new Error(
      `${letters} letras: apenas ${selected.length}/${PER_LENGTH} treinos válidos.`,
    );
  }

  return selected.map((candidate, index) => {
    const label: Difficulty =
      candidate.distance <= 3 ? "easy" : candidate.distance === 4 ? "normal" : "hard";
    return {
      id: `practice-${letters}-${index + 1}`,
      number: index + 1,
      mode: "infinite" as const,
      letters,
      boards: [{ start: candidate.start, target: candidate.target }],
      moveLimit: candidate.distance + 3,
      optimalMoves: candidate.distance,
      difficulty: label,
      difficultyScore: Math.round(candidate.score * 100) / 100,
      dictionaryVersion: dict.version,
      rulesVersion: RULES_VERSION,
    };
  });
}

function main(): void {
  const random = mulberry32(SEED);
  const extra: Puzzle[] = [];
  const solutions: Record<
    string,
    {
      puzzleId: string;
      boards: {
        start: string;
        target: string;
        path: string[];
        distance: number;
        pathCount: string;
        pathCountCapped: boolean;
      }[];
    }
  > = {};

  for (const letters of [4, 6, 7]) {
    const puzzles = generateFor(letters, random);
    const dict = dictionaryFor(letters);
    const graph = new WordGraph(dict.accepted);
    for (const puzzle of puzzles) {
      const board = puzzle.boards[0]!;
      const result = bfs(board.start, board.target, graph);
      if (!result) throw new Error(`${puzzle.id}: sem caminho`);
      if (result.distance !== puzzle.optimalMoves) {
        throw new Error(`${puzzle.id}: ótimo divergente`);
      }
      extra.push(puzzle);
      const count = countShortestPaths(board.start, board.target, graph);
      solutions[puzzle.id] = {
        puzzleId: puzzle.id,
        boards: [
          {
            start: board.start,
            target: board.target,
            path: result.path,
            distance: result.distance,
            pathCount: count.count.toString(),
            pathCountCapped: count.capped,
          },
        ],
      };
    }
  }

  const practice = JSON.parse(readFileSync(PRACTICE_FILE, "utf8")) as {
    generatedAt: string;
    seed: number;
    dictionaryVersion: string;
    rulesVersion: string;
    launchDate: string;
    lastPublicDate: string;
    puzzles: Puzzle[];
  };
  const existing = practice.puzzles.filter((puzzle) => puzzle.letters === 5);
  practice.puzzles = [...existing, ...extra];
  practice.generatedAt = new Date().toISOString();
  writeFileSync(PRACTICE_FILE, JSON.stringify(practice), "utf8");

  const allSolutions = JSON.parse(readFileSync(SOLUTIONS_FILE, "utf8")) as Record<
    string,
    unknown
  >;
  for (const [id, record] of Object.entries(solutions)) allSolutions[id] = record;
  writeFileSync(SOLUTIONS_FILE, JSON.stringify(allSolutions), "utf8");

  const counts = new Map<number, number>();
  for (const puzzle of practice.puzzles) {
    counts.set(puzzle.letters, (counts.get(puzzle.letters) ?? 0) + 1);
  }

  const report = [
    "# Treino multiletrado",
    "",
    `Gerado em ${practice.generatedAt} com seed \`${SEED}\`.`,
    "",
    "| Letras | Treinos | Distância mínima |",
    "|---:|---:|---|",
    ...[4, 5, 6, 7].map((letters) => {
      const puzzles = practice.puzzles.filter((puzzle) => puzzle.letters === letters);
      const min = Math.min(...puzzles.map((puzzle) => puzzle.optimalMoves));
      const max = Math.max(...puzzles.map((puzzle) => puzzle.optimalMoves));
      return `| ${letters} | ${puzzles.length} | ${min}–${max} |`;
    }),
    "",
    "Todos os caminhos foram revalidados com BFS usando o dicionário versionado.",
    "O Classic diário permanece exclusivamente de 5 letras; estes desafios",
    "alimentam apenas o Infinite Switch e não consomem datas futuras.",
    "",
  ].join("\n");
  writeFileSync(REPORT, report, "utf8");

  console.log(
    `OK treinos=${practice.puzzles.length} (${[...counts.entries()]
      .map(([letters, count]) => `${letters}:${count}`)
      .join(" ")})`,
  );
  console.log(`   relatório=${REPORT}`);
}

main();
