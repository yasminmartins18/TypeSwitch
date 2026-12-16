import { dictionaryFor } from "@/core/dictionary/pt-br";

interface MoveHistoryProps {
  words: string[];
  target: string;
}

export function MoveHistory({ words, target }: MoveHistoryProps) {
  const dictionary = dictionaryFor(target.length);
  if (words.length <= 1) {
    return (
      <p className="history__empty">
        Suas palavras aparecem aqui. Cada movimento precisa mudar exatamente uma
        letra.
      </p>
    );
  }

  return (
    <ol className="history" aria-label="Histórico de palavras">
      {words.slice(1).map((word, index) => {
        const previous = words[index]!;
        const changed = Array.from(word).findIndex(
          (letter, position) => letter !== previous[position],
        );
        const display = dictionary.display(word).toUpperCase();
        return (
          <li key={`${word}-${index}`} className="history__item">
            <span className="history__index">{String(index + 1).padStart(2, "0")}</span>
            <span className="history__word">
              {Array.from(display).map((letter, position) => (
                <span
                  key={position}
                  className={
                    position === changed
                      ? `history__letter history__letter--changed${
                          word[position] === target[position]
                            ? " history__letter--match"
                            : ""
                        }`
                      : "history__letter"
                  }
                >
                  {letter}
                </span>
              ))}
            </span>
            <span className="history__meta">
              {word === target ? "destino" : index + 1 === words.length - 1 ? "atual" : "válida"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
