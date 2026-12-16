/**
 * Gerador determinístico de desafios do TypeSwitch.
 *
 * - Usa o dicionário real de 5 letras.
 * - Gera candidatos por BFS no grafo.
 * - Filtra por familiaridade, múltiplos caminhos mínimos, becos sem saída e
 *   variedade de palavras.
 * - Publica 120 dias de desafios passados, 30 dias futuros privados, 80 treinos
 *   e 20 desafios Double.
 * - Mantém as soluções fora de qualquer arquivo importado pelo cliente.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { dictionary } from "../../src/core/dictionary/pt-br";
import type { Difficulty, DifficultyResult } from "../../src/core/graph/difficulty";
import { analyzePuzzle, moveLimitFor } from "../../src/core/graph/difficulty";
import { bfs } from "../../src/core/graph/bfs";
import { WordGraph } from "../../src/core/graph/graph";
import type { Puzzle } from "../../src/core/engine/types";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const PUZZLE_DIR = resolve(ROOT, "data/puzzles");
const PRIVATE_DIR = resolve(PUZZLE_DIR, "private");
const REPORT = resolve(ROOT, "docs/reports/PUZZLE_GENERATION.md");
const SEED = 20260819;
const RULES_VERSION = "1.0.0";
const DAILY_DAYS = 120;
const FUTURE_DAYS = 30;
const PRACTICE_COUNT = 80;
const DOUBLE_COUNT = 120;

type Candidate = {
  start: string;
  target: string;
  distance: number;
  path: string[];
  quickScore: number;
};

type Analyzed = Candidate & {
  result: DifficultyResult;
};

type SolutionBoard = {
  start: string;
  target: string;
  path: string[];
  distance: number;
  pathCount: string;
  pathCountCapped: boolean;
};

type SolutionRecord = {
  puzzleId: string;
  boards: SolutionBoard[];
};

type PuzzleFile = {
  generatedAt: string;
  seed: number;
  dictionaryVersion: string;
  rulesVersion: string;
  launchDate: string;
  lastPublicDate: string;
  puzzles: Puzzle[];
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

function dateInSaoPaulo(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function parseDate(date: string): Date {
  return new Date(`${date}T12:00:00.000Z`);
}

function addDays(date: string, days: number): string {
  const next = parseDate(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

function dateRange(first: string, days: number): string[] {
  return Array.from({ length: days }, (_, index) => addDays(first, index));
}

function writeJson(path: string, value: unknown, pretty = false): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(
    path,
    JSON.stringify(value, null, pretty ? 2 : 0),
    "utf8",
  );
}

function quickScore(
  start: string,
  target: string,
  distance: number,
  path: string[],
): number {
  const inner = path.slice(1, -1);
  const preferred = inner.filter((word) => dictionary.isPreferred(word)).length;
  const preferredRatio = inner.length === 0 ? 1 : preferred / inner.length;
  const freqs =
    Math.log10(dictionary.frequencyOf(start) + 1) +
    Math.log10(dictionary.frequencyOf(target) + 1);
  return preferredRatio * 4 + freqs - Math.abs(distance - 4) * 0.35;
}

function pathPreferredRatio(path: string[]): number {
  const inner = path.slice(1, -1);
  if (inner.length === 0) return 1;
  return inner.filter((word) => dictionary.isPreferred(word)).length / inner.length;
}

function changedPositions(path: string[]): number {
  const positions = new Set<number>();
  for (let i = 0; i < path.length - 1; i += 1) {
    const from = path[i]!;
    const to = path[i + 1]!;
    for (let j = 0; j < from.length; j += 1) {
      if (from[j] !== to[j]) positions.add(j);
    }
  }
  return positions.size;
}

function candidateKey(start: string, target: string): string {
  return [start, target].sort().join(">");
}

function main(): void {
  const started = Date.now();
  const random = mulberry32(SEED);
  const today = process.env.TODAY ?? dateInSaoPaulo();
  const dailyDates = dateRange(addDays(today, -(DAILY_DAYS - 1)), DAILY_DAYS);
  const futureDates = dateRange(addDays(today, 1), FUTURE_DAYS);

  const graph = new WordGraph(dictionary.accepted);
  const neighbors = (word: string): string[] => graph.neighbors(word);

  function bfsIndexed(start: string, maxDepth: number) {
    const distances = new Map<string, number>([[start, 0]]);
    const parents = new Map<string, string | null>([[start, null]]);
    const queue = [start];
    let head = 0;
    while (head < queue.length) {
      const node = queue[head]!;
      head += 1;
      const d = distances.get(node)!;
      if (d >= maxDepth) continue;
      for (const next of neighbors(node)) {
        if (distances.has(next)) continue;
        distances.set(next, d + 1);
        parents.set(next, node);
        queue.push(next);
      }
    }
    return { distances, parents };
  }

  function reconstruct(parents: Map<string, string | null>, target: string): string[] {
    const path: string[] = [];
    let node: string | null | undefined = target;
    while (node !== null && node !== undefined) {
      path.push(node);
      node = parents.get(node);
    }
    return path.reverse();
  }

  const starts = shuffle(
    [...dictionary.puzzleWords].filter(
      (word) => dictionary.frequencyOf(word) > 0,
    ),
    random,
  );

  const candidates = new Map<string, Candidate>();
  for (const start of starts) {
    if (candidates.size >= 2600) break;
    const { distances, parents } = bfsIndexed(start, 6);
    const local: Candidate[] = [];
    for (const [target, distance] of distances) {
      if (distance < 3 || distance > 5) continue;
      if (target === start) continue;
      if (!dictionary.isPuzzleWord(target)) continue;
      if (dictionary.isAmbiguous(start) || dictionary.isAmbiguous(target)) continue;
      const path = reconstruct(parents, target);
      if (pathPreferredRatio(path) < 0.4) continue;
      local.push({
        start,
        target,
        distance,
        path,
        quickScore: quickScore(start, target, distance, path),
      });
    }
    local.sort((a, b) => b.quickScore - a.quickScore);
    for (const candidate of local.slice(0, 20)) {
      const key = candidateKey(candidate.start, candidate.target);
      if (!candidates.has(key)) candidates.set(key, candidate);
    }
  }

  const analyzed: Analyzed[] = [];
  for (const candidate of candidates.values()) {
    const result = analyze(candidate);
    if (!result) continue;
    analyzed.push({ ...candidate, result });
  }

  function analyze(candidate: Candidate): DifficultyResult | null {
    const result = analyzePuzzle(candidate.start, candidate.target, dictionary, graph);
    if (!result) return null;
    if (result.features.preferredRatio < 0.35) return null;
    if (result.features.deadEndRatio > 0.9) return null;
    if (changedPositions(candidate.path) < 3) return null;
    if (result.features.distance < 3 || result.features.distance > 6) return null;
    return result;
  }

  if (analyzed.length < 280) {
    console.log(
      `debug: starts=${starts.length} candidates=${candidates.size} analyzed=${analyzed.length}`,
    );
    throw new Error(
      `Candidatos insuficientes: ${analyzed.length}. Ajuste os filtros ou a fonte.`,
    );
  }

  const tierOf = (candidate: Analyzed): number => {
    const f = candidate.result.features;
    if (f.pathCount >= 2 && f.deadEndRatio <= 0.8 && f.preferredRatio >= 0.5) {
      return 0;
    }
    return f.pathCount >= 2 ? 1 : 2;
  };
  analyzed.sort(
    (a, b) => tierOf(a) - tierOf(b) || a.result.score - b.result.score,
  );

  const selected: Analyzed[] = [];
  const usedPairs = new Set<string>();
  const usedStarts = new Set<string>();
  const usedTargets = new Set<string>();
  const wordUses = new Map<string, number>();

  function trySelect(candidate: Analyzed, maxWordUses = 3): boolean {
    if (selected.length >= DAILY_DAYS) return false;
    const pair = candidateKey(candidate.start, candidate.target);
    if (usedPairs.has(pair)) return false;
    if (usedStarts.has(candidate.start) || usedTargets.has(candidate.target)) {
      return false;
    }
    for (const word of candidate.path) {
      if ((wordUses.get(word) ?? 0) >= maxWordUses) return false;
    }
    selected.push(candidate);
    usedPairs.add(pair);
    usedStarts.add(candidate.start);
    usedTargets.add(candidate.target);
    for (const word of candidate.path) {
      wordUses.set(word, (wordUses.get(word) ?? 0) + 1);
    }
    return true;
  }

  // Calibra os rótulos pela distribuição real do catálogo: 1/3 fácil,
  // 1/3 normal, 1/3 difícil. Assim a dificuldade exibida é relativa ao
  // conjunto publicado, não a limiares arbitrários.
  const allScores = analyzed
    .map((item) => item.result.score)
    .sort((a, b) => a - b);
  const quantile = (q: number): number =>
    allScores[Math.min(allScores.length - 1, Math.floor(q * allScores.length))] ??
    0;
  const easyMax = quantile(1 / 3);
  const normalMax = quantile(2 / 3);
  const labelOf = (candidate: Analyzed): Difficulty => {
    const score = candidate.result.score;
    if (score <= easyMax) return "easy";
    if (score <= normalMax) return "normal";
    return "hard";
  };

  const buckets: Record<Difficulty, Analyzed[]> = {
    easy: analyzed.filter((item) => labelOf(item) === "easy"),
    normal: analyzed.filter((item) => labelOf(item) === "normal"),
    hard: analyzed.filter((item) => labelOf(item) === "hard"),
  };
  const targetPerBucket = Math.ceil(DAILY_DAYS / 3);
  for (const label of ["easy", "normal", "hard"] as const) {
    let picked = 0;
    for (const candidate of buckets[label] ?? []) {
      if (picked >= targetPerBucket) break;
      if (trySelect(candidate)) picked += 1;
    }
  }
  for (const candidate of analyzed) {
    if (selected.length >= DAILY_DAYS) break;
    trySelect(candidate);
  }
  if (selected.length < DAILY_DAYS) {
    throw new Error(
      `Desafios diários insuficientes: ${selected.length}/${DAILY_DAYS}.`,
    );
  }

  selected.sort((a, b) => a.result.score - b.result.score);

  const classic: Puzzle[] = [];
  const solutions: Record<string, SolutionRecord> = {};
  for (let i = 0; i < selected.length; i += 1) {
    const candidate = selected[i]!;
    const number = i + 1;
    const id = `classic-${number}`;
    const date = dailyDates[i]!;
    const optimalMoves = candidate.result.features.distance;
    const puzzle: Puzzle = {
      id,
      number,
      mode: "classic",
      letters: 5,
      boards: [{ start: candidate.start, target: candidate.target }],
      moveLimit: moveLimitFor(labelOf(candidate), optimalMoves),
      optimalMoves,
      difficulty: labelOf(candidate),
      difficultyScore: candidate.result.score,
      date,
      dictionaryVersion: dictionary.version,
      rulesVersion: RULES_VERSION,
    };
    classic.push(puzzle);
    solutions[id] = {
      puzzleId: id,
      boards: [
        {
          start: candidate.start,
          target: candidate.target,
          path: candidate.result.features.shortestPath,
          distance: optimalMoves,
          pathCount: candidate.result.features.pathCount.toString(),
          pathCountCapped: candidate.result.features.pathCountCapped,
        },
      ],
    };
  }

  // Reserva para treino, futuro e Double, sem reutilizar os pares diários.
  const reserve = analyzed.filter((candidate) => {
    const pair = candidateKey(candidate.start, candidate.target);
    return !usedPairs.has(pair);
  });

  const practice: Puzzle[] = [];
  for (let i = 0; i < PRACTICE_COUNT && i < reserve.length; i += 1) {
    const candidate = reserve[i]!;
    const number = i + 1;
    const id = `practice-${number}`;
    const optimalMoves = candidate.result.features.distance;
    practice.push({
      id,
      number,
      mode: "infinite",
      letters: 5,
      boards: [{ start: candidate.start, target: candidate.target }],
      moveLimit: moveLimitFor(labelOf(candidate), optimalMoves) + 2,
      optimalMoves,
      difficulty: labelOf(candidate),
      difficultyScore: candidate.result.score,
      dictionaryVersion: dictionary.version,
      rulesVersion: RULES_VERSION,
    });
    solutions[id] = {
      puzzleId: id,
      boards: [
        {
          start: candidate.start,
          target: candidate.target,
          path: candidate.result.features.shortestPath,
          distance: optimalMoves,
          pathCount: candidate.result.features.pathCount.toString(),
          pathCountCapped: candidate.result.features.pathCountCapped,
        },
      ],
    };
  }

  const future: Puzzle[] = [];
  const futureOffset = PRACTICE_COUNT;
  for (let i = 0; i < FUTURE_DAYS; i += 1) {
    const candidate = reserve[futureOffset + i];
    if (!candidate) break;
    const number = DAILY_DAYS + i + 1;
    const id = `classic-${number}`;
    const optimalMoves = candidate.result.features.distance;
    const puzzle: Puzzle = {
      id,
      number,
      mode: "classic",
      letters: 5,
      boards: [{ start: candidate.start, target: candidate.target }],
      moveLimit: moveLimitFor(labelOf(candidate), optimalMoves),
      optimalMoves,
      difficulty: labelOf(candidate),
      difficultyScore: candidate.result.score,
      date: futureDates[i]!,
      dictionaryVersion: dictionary.version,
      rulesVersion: RULES_VERSION,
    };
    future.push(puzzle);
    solutions[id] = {
      puzzleId: id,
      boards: [
        {
          start: candidate.start,
          target: candidate.target,
          path: candidate.result.features.shortestPath,
          distance: optimalMoves,
          pathCount: candidate.result.features.pathCount.toString(),
          pathCountCapped: candidate.result.features.pathCountCapped,
        },
      ],
    };
  }

  const double: Puzzle[] = [];
  const doubleOffset = futureOffset + future.length;
  for (let i = 0; i < DOUBLE_COUNT; i += 1) {
    const first = reserve[doubleOffset + i * 2];
    const second = reserve[doubleOffset + i * 2 + 1];
    if (!first || !second) break;
    const boards = [first, second];
    const optimalMoves = boards.reduce(
      (sum, candidate) => sum + candidate.result.features.distance,
      0,
    );
    const hardest = boards.reduce<Difficulty>((label, candidate) => {
      const order: Record<Difficulty, number> = { easy: 0, normal: 1, hard: 2 };
      return (order[labelOf(candidate)] ?? 0) > (order[label] ?? 0)
        ? labelOf(candidate)
        : label;
    }, "easy");
    const id = `double-${i + 1}`;
    double.push({
      id,
      number: i + 1,
      mode: "double",
      letters: 5,
      boards: boards.map((candidate) => ({
        start: candidate.start,
        target: candidate.target,
      })),
      moveLimit: optimalMoves + (hardest === "easy" ? 6 : hardest === "normal" ? 4 : 2),
      optimalMoves,
      difficulty: hardest,
      difficultyScore: Math.max(...boards.map((candidate) => candidate.result.score)),
      date: dailyDates[i]!,
      dictionaryVersion: dictionary.version,
      rulesVersion: RULES_VERSION,
    });
    solutions[id] = {
      puzzleId: id,
      boards: boards.map((candidate) => ({
        start: candidate.start,
        target: candidate.target,
        path: candidate.result.features.shortestPath,
        distance: candidate.result.features.distance,
        pathCount: candidate.result.features.pathCount.toString(),
        pathCountCapped: candidate.result.features.pathCountCapped,
      })),
    };
  }

  // Validação final independente: BFS real contra o catálogo público.
  const errors: string[] = [];
  for (const puzzle of classic) {
    for (const board of puzzle.boards) {
      const result = bfs(board.start, board.target, dictionary);
      if (!result) {
        errors.push(`${puzzle.id}: sem caminho`);
        continue;
      }
      if (result.distance !== puzzle.optimalMoves) {
        errors.push(
          `${puzzle.id}: ótimo ${puzzle.optimalMoves}, BFS ${result.distance}`,
        );
      }
      if (result.distance > puzzle.moveLimit) {
        errors.push(`${puzzle.id}: ótimo maior que o limite`);
      }
      for (const word of result.path) {
        if (!dictionary.has(word)) errors.push(`${puzzle.id}: palavra inválida ${word}`);
      }
    }
    if (!puzzle.date || puzzle.date > today) {
      errors.push(`${puzzle.id}: data pública inválida`);
    }
  }
  for (const puzzle of [...practice, ...double]) {
    for (const board of puzzle.boards) {
      const result = bfs(board.start, board.target, dictionary);
      if (!result) errors.push(`${puzzle.id}: sem caminho`);
      if (result && result.distance > puzzle.moveLimit) {
        errors.push(`${puzzle.id}: ótimo maior que o limite`);
      }
    }
  }
  if (errors.length > 0) {
    throw new Error(`Validação falhou:\n${errors.slice(0, 20).join("\n")}`);
  }

  const publicClassic: PuzzleFile = {
    generatedAt: new Date().toISOString(),
    seed: SEED,
    dictionaryVersion: dictionary.version,
    rulesVersion: RULES_VERSION,
    launchDate: dailyDates[0]!,
    lastPublicDate: dailyDates[dailyDates.length - 1]!,
    puzzles: classic,
  };
  const publicPractice: PuzzleFile = {
    generatedAt: publicClassic.generatedAt,
    seed: SEED,
    dictionaryVersion: dictionary.version,
    rulesVersion: RULES_VERSION,
    launchDate: "",
    lastPublicDate: "",
    puzzles: practice,
  };
  const publicDouble: PuzzleFile = {
    generatedAt: publicClassic.generatedAt,
    seed: SEED,
    dictionaryVersion: dictionary.version,
    rulesVersion: RULES_VERSION,
    launchDate: dailyDates[0]!,
    lastPublicDate: dailyDates[dailyDates.length - 1]!,
    puzzles: double,
  };
  const privateFuture = {
    generatedAt: publicClassic.generatedAt,
    seed: SEED,
    dictionaryVersion: dictionary.version,
    rulesVersion: RULES_VERSION,
    puzzles: future,
  };

  writeJson(resolve(PUZZLE_DIR, "classic.json"), publicClassic);
  writeJson(resolve(PUZZLE_DIR, "practice.json"), publicPractice);
  writeJson(resolve(PUZZLE_DIR, "double.json"), publicDouble);
  writeJson(resolve(PRIVATE_DIR, "future.json"), privateFuture, true);
  writeJson(resolve(PRIVATE_DIR, "solutions.json"), solutions);

  const distribution = classic.reduce<Record<string, number>>((acc, puzzle) => {
    acc[puzzle.difficulty] = (acc[puzzle.difficulty] ?? 0) + 1;
    return acc;
  }, {});

  const examples = classic
    .slice()
    .sort((a, b) => (b.difficultyScore ?? 0) - (a.difficultyScore ?? 0))
    .slice(0, 10);

  const report = [
    "# Relatório de geração de desafios",
    "",
    `Gerado em ${publicClassic.generatedAt} com seed \`${SEED}\`.`,
    "",
    "## Catálogo",
    "",
    "| Conjunto | Quantidade | Período |",
    "|---|---:|---|",
    `| Classic (público) | ${classic.length} | ${publicClassic.launchDate} → ${publicClassic.lastPublicDate} |`,
    `| Perfect (derivado do Classic) | ${classic.length} | mesmo período |`,
    `| Practice / Infinite | ${practice.length} | sem data |`,
    `| Double | ${double.length} | sem data |`,
    `| Futuro privado | ${future.length} | ${future[0]?.date ?? "—"} → ${future[future.length - 1]?.date ?? "—"} |`,
    "",
    "## Distribuição de dificuldade (Classic)",
    "",
    "| Dificuldade | Quantidade |",
    "|---|---:|",
    ...Object.entries(distribution).map(([label, count]) => `| ${label} | ${count} |`),
    "",
    "## Validação",
    "",
    "- Todos os desafios publicados têm caminho encontrado por BFS.",
    "- `optimalMoves` é a distância mínima real do grafo.",
    "- Todas as palavras dos caminhos pertencem ao dicionário aceito.",
    "- Nenhuma data pública é futura.",
    "- Soluções ficam em `data/puzzles/private/solutions.json` e no futuro privado.",
    "- O cliente importa apenas `classic.json`, `practice.json` e `double.json`;",
    "  nenhum desses arquivos contém caminhos ou soluções.",
    "",
    "## Exemplos mais difíceis",
    "",
    ...examples.map((puzzle) => {
      const board = puzzle.boards[0]!;
      const endpoints = [board.start, board.target]
        .map((word) => dictionary.display(word).toUpperCase())
        .join(" → … → ");
      return `- **${puzzle.id}** (${puzzle.date}, ${puzzle.difficulty}, score ${puzzle.difficultyScore}) · ${endpoints}`;
    }),
    "",
    "## Desempenho",
    "",
    `- Tempo de geração: ${((Date.now() - started) / 1000).toFixed(1)} s`,
    `- Candidatos analisados: ${analyzed.length}`,
    `- Desafios diários selecionados: ${classic.length}`,
    "",
  ].join("\n");

  writeFileSync(REPORT, report, "utf8");

  console.log(
    `OK classic=${classic.length} practice=${practice.length} double=${double.length} future=${future.length}`,
  );
  console.log(`   analisados=${analyzed.length} seed=${SEED} today=${today}`);
  console.log(`   distribuição=${JSON.stringify(distribution)}`);
  console.log(`   relatório=${REPORT}`);
}

main();
