import { getNeighbors, type WordSet } from "./neighbors";

export type GraphSource = WordSet & {
  neighbors?: (word: string) => string[];
};

function neighborsOf(word: string, source: GraphSource): string[] {
  return source.neighbors ? source.neighbors(word) : getNeighbors(word, source);
}

export interface BfsOptions {
  maxDepth?: number;
}

export interface BfsResult {
  distance: number;
  path: string[];
  visited: number;
}

export interface BfsTree {
  distances: Map<string, number>;
  parents: Map<string, string | null>;
}

export interface PathCountResult {
  count: bigint;
  capped: boolean;
  distance: number;
}

export interface BidirectionalResult extends BfsResult {
  forwardVisited: number;
  backwardVisited: number;
}

export function reconstructPath(
  parents: Map<string, string | null>,
  target: string,
): string[] {
  const path: string[] = [];
  let node: string | null | undefined = target;
  while (node !== null && node !== undefined) {
    path.push(node);
    node = parents.get(node);
  }
  return path.reverse();
}

/**
 * BFS que devolve a árvore completa (distâncias e predecessores).
 * É a primitiva usada pelo analisador para não repetir buscas.
 */
export function bfsTree(
  start: string,
  words: GraphSource,
  options: BfsOptions = {},
): BfsTree {
  const maxDepth = options.maxDepth ?? Number.POSITIVE_INFINITY;
  const distances = new Map<string, number>([[start, 0]]);
  const parents = new Map<string, string | null>([[start, null]]);
  if (!words.has(start)) return { distances, parents };
  const queue: string[] = [start];
  let head = 0;
  while (head < queue.length) {
    const node = queue[head]!;
    head += 1;
    const distance = distances.get(node)!;
    if (distance >= maxDepth) continue;
    for (const neighbor of neighborsOf(node, words)) {
      if (distances.has(neighbor)) continue;
      distances.set(neighbor, distance + 1);
      parents.set(neighbor, node);
      queue.push(neighbor);
    }
  }
  return { distances, parents };
}

/** BFS clássico. Retorna null se não houver caminho dentro de maxDepth. */
export function bfs(
  start: string,
  target: string,
  words: GraphSource,
  options: BfsOptions = {},
): BfsResult | null {
  if (start.length !== target.length) return null;
  if (start === target) return { distance: 0, path: [start], visited: 1 };
  if (!words.has(start) || !words.has(target)) return null;

  const maxDepth = options.maxDepth ?? Number.POSITIVE_INFINITY;
  const distances = new Map<string, number>([[start, 0]]);
  const parents = new Map<string, string | null>([[start, null]]);
  const queue: string[] = [start];
  let head = 0;
  let visited = 1;

  while (head < queue.length) {
    const node = queue[head]!;
    head += 1;
    const distance = distances.get(node)!;
    if (distance >= maxDepth) continue;

    for (const neighbor of neighborsOf(node, words)) {
      if (distances.has(neighbor)) continue;
      const nextDistance = distance + 1;
      distances.set(neighbor, nextDistance);
      parents.set(neighbor, node);
      visited += 1;
      if (neighbor === target) {
        return {
          distance: nextDistance,
          path: reconstructPath(parents, neighbor),
          visited,
        };
      }
      queue.push(neighbor);
    }
  }

  return null;
}

/**
 * BFS bidirecional. Expande sempre o lado menor e para no primeiro encontro.
 * Usado quando o benchmark mostra vantagem para consultas entre dois vértices.
 */
export function bidirectionalBfs(
  start: string,
  target: string,
  words: GraphSource,
  options: BfsOptions = {},
): BidirectionalResult | null {
  if (start.length !== target.length) return null;
  if (start === target) {
    return {
      distance: 0,
      path: [start],
      visited: 1,
      forwardVisited: 1,
      backwardVisited: 1,
    };
  }
  if (!words.has(start) || !words.has(target)) return null;

  const maxDepth = options.maxDepth ?? Number.POSITIVE_INFINITY;
  const forward = new Map<string, string | null>([[start, null]]);
  const backward = new Map<string, string | null>([[target, null]]);
  let forwardFrontier = [start];
  let backwardFrontier = [target];
  let forwardDepth = 0;
  let backwardDepth = 0;

  const combine = (meeting: string): BidirectionalResult => {
    const left = reconstructPath(forward, meeting);
    const right = reconstructPath(backward, meeting);
    const path = [...left, ...right.slice().reverse().slice(1)];
    return {
      distance: path.length - 1,
      path,
      visited: forward.size + backward.size,
      forwardVisited: forward.size,
      backwardVisited: backward.size,
    };
  };

  while (
    forwardFrontier.length > 0 &&
    backwardFrontier.length > 0 &&
    forwardDepth + backwardDepth < maxDepth
  ) {
    const expandForward = forwardFrontier.length <= backwardFrontier.length;

    if (expandForward) {
      forwardDepth += 1;
      const next: string[] = [];
      for (const node of forwardFrontier) {
        for (const neighbor of neighborsOf(node, words)) {
          if (forward.has(neighbor)) continue;
          forward.set(neighbor, node);
          if (backward.has(neighbor)) return combine(neighbor);
          next.push(neighbor);
        }
      }
      forwardFrontier = next;
    } else {
      backwardDepth += 1;
      const next: string[] = [];
      for (const node of backwardFrontier) {
        for (const neighbor of neighborsOf(node, words)) {
          if (backward.has(neighbor)) continue;
          backward.set(neighbor, node);
          if (forward.has(neighbor)) return combine(neighbor);
          next.push(neighbor);
        }
      }
      backwardFrontier = next;
    }
  }

  return null;
}

/** Distâncias a partir de `start`, opcionalmente limitadas por profundidade. */
export function getDistances(
  start: string,
  words: GraphSource,
  maxDepth = Number.POSITIVE_INFINITY,
): Map<string, number> {
  return bfsTree(start, words, { maxDepth }).distances;
}

export function getShortestDistance(
  start: string,
  target: string,
  words: GraphSource,
): number {
  const result = bfs(start, target, words);
  return result?.distance ?? Number.POSITIVE_INFINITY;
}

export function getReachable(
  start: string,
  words: GraphSource,
  maxDepth = Number.POSITIVE_INFINITY,
): string[] {
  return [...getDistances(start, words, maxDepth).keys()];
}

const PATH_COUNT_CAP = 10n ** 30n;

/**
 * Conta caminhos mínimos usando duas árvores de BFS já calculadas.
 * Programação dinâmica por níveis; não enumera caminhos.
 */
export function countShortestPathsFromTrees(
  start: string,
  target: string,
  distS: Map<string, number>,
  distT: Map<string, number>,
  source?: GraphSource,
): PathCountResult {
  const distance = distS.get(target);
  if (distance === undefined) {
    return { count: 0n, capped: false, distance: Number.POSITIVE_INFINITY };
  }
  if (distance === 0) return { count: 1n, capped: false, distance };

  const levels: string[][] = Array.from({ length: distance + 1 }, () => []);
  for (const [node, d] of distS) {
    const dt = distT.get(node);
    if (dt !== undefined && d + dt === distance && d <= distance) {
      levels[d]!.push(node);
    }
  }

  let capped = false;
  const counts = new Map<string, bigint>([[start, 1n]]);

  for (let level = 0; level < distance; level += 1) {
    for (const node of levels[level]!) {
      const base = counts.get(node);
      if (!base) continue;
      const neighbors = source
        ? neighborsOf(node, source)
        : getNeighbors(node, { has: (word) => distS.has(word) });
      for (const neighbor of neighbors) {
        if (distS.get(neighbor) !== level + 1) continue;
        const dt = distT.get(neighbor);
        if (dt === undefined || level + 1 + dt !== distance) continue;
        const next = (counts.get(neighbor) ?? 0n) + base;
        if (next > PATH_COUNT_CAP) {
          capped = true;
          counts.set(neighbor, PATH_COUNT_CAP);
        } else {
          counts.set(neighbor, next);
        }
      }
    }
  }

  return { count: counts.get(target) ?? 0n, capped, distance };
}

/** Conta caminhos mínimos com duas BFS completas. */
export function countShortestPaths(
  start: string,
  target: string,
  words: GraphSource,
): PathCountResult {
  const distS = getDistances(start, words);
  if (!distS.has(target)) {
    return { count: 0n, capped: false, distance: Number.POSITIVE_INFINITY };
  }
  const distT = getDistances(target, words);
  return countShortestPathsFromTrees(start, target, distS, distT, words);
}

export function countToNumber(count: bigint): number {
  if (count > BigInt(Number.MAX_SAFE_INTEGER)) return Number.MAX_SAFE_INTEGER;
  return Number(count);
}
