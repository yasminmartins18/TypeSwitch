/**
 * Vizinhança no grafo.
 *
 * A forma canônica de consulta é `getNeighbors`, que testa 26 letras em cada
 * posição contra o `Set` de palavras aceitas. Para 5 letras são 130 testes por
 * palavra — rápido o suficiente para o cliente e sem baixar um índice pesado.
 *
 * O índice por padrões wildcard é usado pelo gerador/benchmarks.
 */

const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");

export interface WordSet {
  has(word: string): boolean;
}

export function getNeighbors(word: string, words: WordSet): string[] {
  const chars = word.split("");
  const result: string[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    const original = chars[i]!;
    for (const letter of ALPHABET) {
      if (letter === original) continue;
      chars[i] = letter;
      const candidate = chars.join("");
      if (words.has(candidate)) result.push(candidate);
    }
    chars[i] = original;
  }
  return result;
}

/** Constrói Map<padrão, palavras> para consultas em lote. */
export function buildPatternIndex(words: Iterable<string>): Map<string, string[]> {
  const index = new Map<string, string[]>();
  for (const word of words) {
    for (let i = 0; i < word.length; i += 1) {
      const pattern = `${word.slice(0, i)}*${word.slice(i + 1)}`;
      const bucket = index.get(pattern);
      if (bucket) bucket.push(word);
      else index.set(pattern, [word]);
    }
  }
  return index;
}

/**
 * Vizinhos a partir do índice de padrões. O índice sozinho pode produzir
 * palavras que compartilham o padrão mas diferem em mais de uma posição em
 * relação à palavra original? Não: o padrão fixa todas as outras posições, então
 * a diferença é exatamente uma. Ainda assim, a checagem explícita documenta o
 * invariante.
 */
export function getNeighborsFromIndex(
  word: string,
  index: Map<string, string[]>,
  words: WordSet,
): string[] {
  const seen = new Set<string>();
  for (let i = 0; i < word.length; i += 1) {
    const pattern = `${word.slice(0, i)}*${word.slice(i + 1)}`;
    for (const candidate of index.get(pattern) ?? []) {
      if (candidate === word || seen.has(candidate)) continue;
      if (words.has(candidate)) seen.add(candidate);
    }
  }
  return [...seen];
}
