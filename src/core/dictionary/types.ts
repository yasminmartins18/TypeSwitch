/**
 * Dicionário do TypeSwitch.
 *
 * O motor trabalha sempre com a forma normalizada (sem acentos/cedilha).
 * A grafia de apresentação é preservada em `display`.
 */

export interface DictionaryCounts {
  accepted: number;
  puzzle: number;
  preferred: number;
  ambiguous: number;
  withFrequency: number;
}

export interface DictionaryData {
  version: string;
  letters: number;
  source: string;
  license: string;
  generatedAt: string;
  counts: DictionaryCounts;
  words: string[];
  display: Record<string, string>;
  puzzle: string[];
  preferred: string[];
  ambiguous: string[];
  frequency: Record<string, number>;
}

export class Dictionary {
  readonly version: string;
  readonly letters: number;
  readonly counts: DictionaryCounts;
  readonly accepted: ReadonlySet<string>;
  readonly puzzleWords: ReadonlySet<string>;
  readonly preferredWords: ReadonlySet<string>;
  readonly ambiguous: ReadonlySet<string>;
  readonly frequency: ReadonlyMap<string, number>;
  private readonly displayMap: ReadonlyMap<string, string>;

  constructor(data: DictionaryData) {
    this.version = data.version;
    this.letters = data.letters;
    this.counts = data.counts;
    this.accepted = new Set(data.words);
    this.puzzleWords = new Set(data.puzzle);
    this.preferredWords = new Set(data.preferred);
    this.ambiguous = new Set(data.ambiguous);
    this.frequency = new Map(Object.entries(data.frequency));
    this.displayMap = new Map(Object.entries(data.display));
  }

  has(word: string): boolean {
    return this.accepted.has(word);
  }

  isPuzzleWord(word: string): boolean {
    return this.puzzleWords.has(word);
  }

  isPreferred(word: string): boolean {
    return this.preferredWords.has(word);
  }

  isAmbiguous(word: string): boolean {
    return this.ambiguous.has(word);
  }

  display(word: string): string {
    return this.displayMap.get(word) ?? word;
  }

  frequencyOf(word: string): number {
    return this.frequency.get(word) ?? 0;
  }

  get size(): number {
    return this.accepted.size;
  }
}
