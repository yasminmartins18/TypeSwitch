import type { Metadata } from "next";
import { dictionary, dictionaryFor, supportedLengths } from "@/core/dictionary/pt-br";

export const metadata: Metadata = {
  title: "Licenças e créditos",
  description:
    "Créditos e licenças do dicionário, da lista de frequência, das fontes e do software usado no TypeSwitch.",
  alternates: { canonical: "/licencas" },
};

export default function LicensesPage() {
  return (
    <main className="page">
      <div className="container narrow">
        <header className="page-heading">
          <p className="eyebrow">Créditos</p>
          <h1 className="page-heading__title">
            Em ombros
            <br />
            <em>de palavras.</em>
          </h1>
          <p className="page-heading__lede">
            O TypeSwitch existe porque outras pessoas organizaram, revisaram e
            abriram listas lexicais. Estes são os créditos e as licenças.
          </p>
        </header>

        <div className="prose">
          <h2>Dicionário de português brasileiro</h2>
          <p>
            Lista <code>br-utf8.txt</code>, do projeto br.ispell / IME-USP,
            organizada por <strong>Paulo Feofiloff</strong> e{" "}
            <strong>Ricardo Ueda Karpischek</strong>. Distribuída sob{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/deed.pt-br"
              target="_blank"
              rel="noreferrer"
            >
              Creative Commons Atribuição 4.0 Internacional (CC BY 4.0)
            </a>
            .
          </p>
          <p>
            O pipeline do TypeSwitch normaliza a lista, remove entradas
            inadequadas por critérios editoriais e versões os artefatos. A versão
            atual do dicionário oficial de 5 letras é{" "}
            <code>{dictionary.version}</code>, com {dictionary.counts.accepted}{" "}
            formas aceitas. Contagens por comprimento:
          </p>
          <ul>
            {supportedLengths.map((letters) => {
              const dict = dictionaryFor(letters);
              return (
                <li key={letters}>
                  {letters} letras: {dict.counts.accepted} aceitas,{" "}
                  {dict.counts.puzzle} palavras-desafio, {dict.counts.preferred}{" "}
                  preferidas.
                </li>
              );
            })}
          </ul>

          <h2>Frequência de uso</h2>
          <p>
            Lista <code>pt_50k.txt</code> do projeto{" "}
            <a
              href="https://github.com/hermitdave/FrequencyWords"
              target="_blank"
              rel="noreferrer"
            >
              FrequencyWords
            </a>
            , derivada de legendas públicas e distribuída sob licença MIT. Usada
            apenas para priorizar palavras familiares e calibrar dificuldade.
          </p>

          <h2>Tipografia</h2>
          <ul>
            <li>
              <strong>Fraunces</strong> — Undercase Type. SIL Open Font License 1.1.
            </li>
            <li>
              <strong>Inter</strong> — Rasmus Andersson. SIL Open Font License 1.1.
            </li>
            <li>
              <strong>JetBrains Mono</strong> — JetBrains. SIL Open Font License
              1.1.
            </li>
          </ul>

          <h2>Software</h2>
          <p>
            Construído com Next.js, React e TypeScript (MIT), Vitest (MIT),
            Playwright (Apache 2.0) e ferramentas de código aberto. O motor de
            grafo, o gerador de desafios e a direção de arte do TypeSwitch são
            originais do projeto.
          </p>

          <h2>Listas editoriais</h2>
          <p>
            Inclusões e exclusões editoriais ficam versionadas em{" "}
            <code>data/dictionaries/editorial/</code>, com justificativa e
            histórico. Elas não alteram a licença da fonte original.
          </p>

          <div className="callout">
            Encontrou uma palavra inadequada, ausente ou ambígua? O TypeSwitch
            inclui um endpoint de relatos para alimentar a fila editorial. A
            correção entra em uma nova versão do dicionário — nunca no meio de uma
            partida.
          </div>

          <p className="muted" style={{ fontSize: "0.78rem" }}>
            Texto completo das licenças:{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/legalcode.pt"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 4.0
            </a>{" "}
            ·{" "}
            <a
              href="https://opensource.org/license/mit"
              target="_blank"
              rel="noreferrer"
            >
              MIT
            </a>{" "}
            ·{" "}
            <a
              href="https://openfontlicense.org/"
              target="_blank"
              rel="noreferrer"
            >
              SIL OFL 1.1
            </a>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
