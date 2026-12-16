import { dictionary } from "../../src/core/dictionary/pt-br";
import { analyzePuzzle } from "../../src/core/graph/difficulty";
import { bfs } from "../../src/core/graph/bfs";
import { WordGraph } from "../../src/core/graph/graph";

const graph = new WordGraph(dictionary.accepted);

const pairs = [
  ["muito", "pobre"],
  ["coisa", "tempo"],
] as const;

for (const [start, target] of pairs) {
  if (!dictionary.has(start) || !dictionary.has(target)) {
    console.log("missing", start, target);
    continue;
  }
  const t0 = performance.now();
  const result = bfs(start, target, dictionary);
  const t1 = performance.now();
  if (!result) {
    console.log("no path", start, target);
    continue;
  }
  const t2 = performance.now();
  const analysis = analyzePuzzle(start, target, dictionary, graph);
  const t3 = performance.now();
  console.log(
    start,
    target,
    "dist",
    result.distance,
    "bfs",
    (t1 - t0).toFixed(1) + "ms",
    "analyze",
    (t3 - t2).toFixed(1) + "ms",
    "paths",
    analysis?.features.pathCount,
    "score",
    analysis?.score,
    "label",
    analysis?.label,
  );
}
