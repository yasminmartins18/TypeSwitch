/**
 * Normalização de palavras do TypeSwitch.
 *
 * Regras:
 * - minúsculas
 * - `ç` vira `c`
 * - acentos são removidos via NFD + remoção de marcas combinantes
 * - a forma normalizada é o nó do grafo; acento não é movimento
 */

export function normalizeWord(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

/** Distância de Hamming entre duas strings de mesmo tamanho. */
export function hammingDistance(a: string, b: string): number {
  const length = Math.min(a.length, b.length);
  let distance = Math.abs(a.length - b.length);
  for (let i = 0; i < length; i += 1) {
    if (a[i] !== b[i]) distance += 1;
  }
  return distance;
}

/**
 * Índice da única posição alterada, ou -1 se não houver exatamente uma.
 * Assume palavras de mesmo tamanho.
 */
export function changedIndex(a: string, b: string): number {
  if (a.length !== b.length) return -1;
  let index = -1;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) {
      if (index >= 0) return -1;
      index = i;
    }
  }
  return index;
}

export function isWordShape(word: string, letters: number): boolean {
  return word.length === letters && /^[a-z]+$/.test(word);
}

export function displayWord(word: string, display?: (w: string) => string): string {
  return (display?.(word) ?? word).toUpperCase();
}
