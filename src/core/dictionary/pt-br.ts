import raw4 from "@data/dictionaries/v1/words-4.json";
import raw5 from "@data/dictionaries/v1/words-5.json";
import raw6 from "@data/dictionaries/v1/words-6.json";
import raw7 from "@data/dictionaries/v1/words-7.json";
import type { DictionaryData } from "./types";
import { Dictionary } from "./types";

export const dictionaryData = raw5 as unknown as DictionaryData;

/** Dicionário oficial de 5 letras usado pelo jogo diário. */
export const dictionary = new Dictionary(dictionaryData);

const dataByLength: Record<number, DictionaryData> = {
  4: raw4 as unknown as DictionaryData,
  5: dictionaryData,
  6: raw6 as unknown as DictionaryData,
  7: raw7 as unknown as DictionaryData,
};

const instances = new Map<number, Dictionary>([[5, dictionary]]);

/** Dicionário do comprimento pedido; fallback para o oficial de 5 letras. */
export function dictionaryFor(letters: number): Dictionary {
  const existing = instances.get(letters);
  if (existing) return existing;
  const data = dataByLength[letters] ?? dictionaryData;
  const created = new Dictionary(data);
  instances.set(letters, created);
  return created;
}

export const supportedLengths = [4, 5, 6, 7] as const;
export type SupportedLength = (typeof supportedLengths)[number];

export function isSupportedLength(value: number): value is SupportedLength {
  return supportedLengths.includes(value as SupportedLength);
}

export const DICTIONARY_VERSION = dictionary.version;
export const DICTIONARY_VERSIONS = Object.fromEntries(
  Object.entries(dataByLength).map(([letters, data]) => [letters, data.version]),
) as Record<number, string>;
