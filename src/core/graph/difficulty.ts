import { changedIndex } from "@/core/dictionary/normalize";
import type { Dictionary } from "@/core/dictionary/types";
import {
  bfsTree,
  countShortestPathsFromTrees,
  countToNumber,
  reconstructPath,
  type GraphSource,
} from "./bfs";
import { getNeighbors } from "./neighbors";

export type Difficulty = "easy" | "normal" | "hard";

export interface DifficultyFeatures {
  distance: number;
  shortestPath: string[];
  pathCount: number;
  pathCountCapped: boolean;
  avgDegree: number;
  preferredRatio: number;
  deadEndRatio: number;
  detourPositions: number;
  startFrequency: number;
  targetFrequency: number;
  familiarity: number;
}

export interface DifficultyResult {
  score: number;
  label: Difficulty;
  features: DifficultyFeatures;
}

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

function familiarityOf(freq: number): number {
  if (freq <= 0) return 0;
  return clamp01(Math.log10(freq + 1) / 6);
}

/**
 * Heurística v0. A dificuldade não é o tamanho da palavra nem apenas a
 * distância: ela combina distância, quantidade de caminhos mínimos, ramificação,
 * familiaridade das palavras do caminho, becos sem saída e letras que precisam
 * ser temporariamente desfeitas.
 */
export function analyzePuzzle(
  start: string,
  target: string,
  dict: Dictionary,
  graph?: GraphSource,
): DifficultyResult | null {
  const source: GraphSource = graph ?? dict;
  const treeS = bfsTree(start, source);
  const distance = treeS.distances.get(target);
  if (distance === undefined || distance === 0) return null;
  const path = reconstructPath(treeS.parents, target);
  const treeT = bfsTree(target, source);
  const distT = treeT.distances;

  const pathCountResult = countShortestPathsFromTrees(
    start,
    target,
    treeS.distances,
    distT,
    source,
  );
  const pathCount = countToNumber(pathCountResult.count);

  let degreeSum = 0;
  let preferredCount = 0;
  let deadEndSum = 0;
  let deadEndSamples = 0;
  const detour = new Set<number>();

  for (let i = 0; i < path.length; i += 1) {
    const node = path[i]!;
    const neighbors = graph
      ? graph.neighbors?.(node) ?? []
      : getNeighbors(node, dict);
    degreeSum += neighbors.length;
    if (i > 0 && i < path.length - 1 && dict.isPreferred(node)) preferredCount += 1;

    const dt = distT.get(node);
    if (dt !== undefined && dt > 0 && neighbors.length > 0) {
      const useful = neighbors.filter(
        (neighbor) => distT.get(neighbor) === dt - 1,
      ).length;
      deadEndSum += 1 - useful / neighbors.length;
      deadEndSamples += 1;
    }

    if (i < path.length - 1) {
      const next = path[i + 1]!;
      const index = changedIndex(node, next);
      if (index >= 0 && node[index] === target[index] && next[index] !== target[index]) {
        detour.add(index);
      }
    }
  }

  const features: DifficultyFeatures = {
    distance,
    shortestPath: path,
    pathCount,
    pathCountCapped: pathCountResult.capped,
    avgDegree: degreeSum / Math.max(1, path.length),
    preferredRatio: preferredCount / Math.max(1, path.length - 2),
    deadEndRatio: deadEndSamples === 0 ? 0 : deadEndSum / deadEndSamples,
    detourPositions: detour.size,
    startFrequency: dict.frequencyOf(start),
    targetFrequency: dict.frequencyOf(target),
    familiarity:
      (familiarityOf(dict.frequencyOf(start)) +
        familiarityOf(dict.frequencyOf(target))) /
      2,
  };

  const distanceHard = clamp01((distance - 3) / 3);
  const pathEase = clamp01(Math.log2(pathCount + 1) / 6);
  const branchEase = clamp01(features.avgDegree / 16);
  const deadHard = clamp01(features.deadEndRatio);
  const detourHard = clamp01(features.detourPositions / 3);

  const score = clamp01(
    0.28 * distanceHard +
      0.15 * (1 - pathEase) +
      0.12 * (1 - branchEase) +
      0.18 * (1 - features.preferredRatio) +
      0.1 * deadHard +
      0.1 * detourHard +
      0.07 * (1 - features.familiarity),
  );

  const label: Difficulty = score < 0.42 ? "easy" : score < 0.68 ? "normal" : "hard";
  return { score: Math.round(score * 1000) / 1000, label, features };
}

export function moveLimitFor(difficulty: Difficulty, optimalMoves: number): number {
  const bonus = difficulty === "easy" ? 4 : difficulty === "normal" ? 3 : 2;
  return optimalMoves + bonus;
}

export function difficultyLabel(value: Difficulty): string {
  return value === "easy" ? "Fácil" : value === "normal" ? "Normal" : "Difícil";
}
