import type { WordSet } from "./neighbors";

/**
 * Grafo de palavras com listas de adjacência pré-computadas.
 *
 * Construído a partir de um índice de padrões: para cada palavra, os padrões
 * com uma posição curinga agrupam todas as palavras que diferem em exatamente
 * uma posição. É a estrutura usada pelo gerador e pelos benchmarks; o cliente
 * usa consultas sob demanda para não baixar o índice.
 */
export class WordGraph implements WordSet {
  readonly adjacency: Map<string, string[]>;
  private readonly wordSet: Set<string>;

  constructor(words: Iterable<string>) {
    this.wordSet = new Set(words);
    const buckets = new Map<string, string[]>();
    for (const word of this.wordSet) {
      for (let i = 0; i < word.length; i += 1) {
        const pattern = `${word.slice(0, i)}*${word.slice(i + 1)}`;
        const bucket = buckets.get(pattern);
        if (bucket) bucket.push(word);
        else buckets.set(pattern, [word]);
      }
    }

    this.adjacency = new Map<string, string[]>();
    for (const word of this.wordSet) {
      const neighbors = new Set<string>();
      for (let i = 0; i < word.length; i += 1) {
        const pattern = `${word.slice(0, i)}*${word.slice(i + 1)}`;
        for (const candidate of buckets.get(pattern) ?? []) {
          if (candidate !== word) neighbors.add(candidate);
        }
      }
      this.adjacency.set(word, [...neighbors]);
    }
  }

  has(word: string): boolean {
    return this.wordSet.has(word);
  }

  neighbors(word: string): string[] {
    return this.adjacency.get(word) ?? [];
  }

  get size(): number {
    return this.wordSet.size;
  }

  degree(word: string): number {
    return this.neighbors(word).length;
  }
}

/** Adapta um `WordSet` qualquer à interface de vizinhança usada pelo analisador. */
export interface NeighborSource {
  has(word: string): boolean;
  neighbors(word: string): string[];
}
