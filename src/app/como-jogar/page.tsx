import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Como jogar",
  description:
    "Aprenda as regras do TypeSwitch: troque uma letra por vez, encontre o caminho mais curto e entenda estrelas, dicas, modos e a sequência diária.",
  alternates: { canonical: "/como-jogar" },
};

const FAQ = [
  {
    question: "Acento conta como movimento?",
    answer:
      "Não. O jogo compara a forma normalizada das palavras: acentos e cedilha não são movimentos. Você pode digitar a palavra com ou sem acento; a interface preserva a grafia correta quando ela existe.",
  },
  {
    question: "Posso repetir uma palavra?",
    answer:
      "Sim, mas cada jogada válida consome um movimento, inclusive voltar a uma palavra anterior. No modo oficial, desfazer também não devolve o movimento.",
  },
  {
    question: "O que acontece se eu errar uma palavra?",
    answer:
      "Nada é consumido. O motor confere tamanho, letras, mudança de exatamente uma posição e presença no dicionário antes de aceitar a jogada.",
  },
  {
    question: "Preciso criar conta?",
    answer:
      "Não. O TypeSwitch é guest-first: o progresso fica no seu navegador, no IndexedDB. Você pode exportar um JSON quando quiser. A conta será opcional para sincronizar entre dispositivos.",
  },
  {
    question: "Como funciona a sequência?",
    answer:
      "A sequência conta apenas vitórias oficiais no Classic diário, uma por dia, no fuso America/Sao_Paulo. Jogar o arquivo, o Perfect, o Double ou o treino não altera a sequência.",
  },
  {
    question: "As dicas acabam com a minha vitória perfeita?",
    answer:
      "Sim. Qualquer dica marca a partida como assistida e limita a nota a duas estrelas. No Perfect Switch as dicas são desativadas por completo.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function HowToPlayPage() {
  return (
    <main className="page">
      <div className="container">
        <header className="page-heading page-heading--split">
          <div>
            <p className="eyebrow">Tutorial de dois minutos</p>
            <h1 className="page-heading__title">
              Uma letra.
              <br />
              <em>Um caminho.</em>
            </h1>
          </div>
          <p className="page-heading__aside">
            Você não precisa decorar nada. O tabuleiro mostra as pontas, o
            orçamento e o seu histórico. O resto é vocabulário e curiosidade.
          </p>
        </header>

        <div className="prose">
          <h2>O objetivo</h2>
          <p>
            Transforme a palavra inicial na palavra de destino trocando{" "}
            <strong>exatamente uma letra por movimento</strong>. Cada palavra
            intermediária precisa existir no dicionário de português brasileiro
            usado pelo jogo. Você vence quando chega ao destino antes de esgotar
            o orçamento.
          </p>

          <div className="example-ladder" aria-label="Exemplo de caminho válido">
            <span>CASA</span>
            <b aria-hidden="true">→</b>
            <span>CAMA</span>
            <b aria-hidden="true">→</b>
            <span>CANA</span>
            <b aria-hidden="true">→</b>
            <span>CARA</span>
            <b aria-hidden="true">→</b>
            <span>CARO</span>
            <b aria-hidden="true">→</b>
            <span>CABO</span>
          </div>
          <p style={{ textAlign: "center", fontSize: "0.78rem" }}>
            Cinco movimentos. Todas as palavras existem no dicionário. Nenhuma
            posição precisa ser bloqueada.
          </p>

          <h2>Como jogar</h2>
          <div className="steps">
            <div className="step-card">
              <span className="step-card__number">1</span>
              <div>
                <h3>Leia as pontas</h3>
                <p>
                  A palavra inicial e o destino ficam sempre visíveis. O número
                  ótimo de movimentos é a sua bússola — mas não é a única rota.
                </p>
              </div>
            </div>
            <div className="step-card">
              <span className="step-card__number">2</span>
              <div>
                <h3>Troque uma letra</h3>
                <p>
                  Toque em uma posição e digite a letra nova, ou use o teclado
                  físico. Letras iguais ao destino ganham um ponto verde; elas
                  podem ser temporariamente desfeitas se o caminho exigir.
                </p>
              </div>
            </div>
            <div className="step-card">
              <span className="step-card__number">3</span>
              <div>
                <h3>Confirme e observe</h3>
                <p>
                  O motor valida a jogada em menos de 100 ms. Jogada inválida não
                  consome movimento. Jogada válida entra no histórico e destaca a
                  letra alterada.
                </p>
              </div>
            </div>
            <div className="step-card">
              <span className="step-card__number">4</span>
              <div>
                <h3>Chegue ao destino</h3>
                <p>
                  Qualquer caminho válido dentro do orçamento vence. O caminho
                  ótimo vale três estrelas; até dois movimentos extras valem duas;
                  o restante vale uma.
                </p>
              </div>
            </div>
          </div>

          <div className="callout">
            <strong>Desfazer não é de graça nos modos competitivos.</strong> A
            palavra volta, mas o movimento continua consumido. No Infinite, o
            desfazer devolve o movimento — é treino.
          </div>

          <h2>Os quatro modos</h2>
          <ul>
            <li>
              <strong>Classic Switch:</strong> um desafio por dia, um tabuleiro,
              orçamento com folga calibrada e três estrelas para o ótimo.
            </li>
            <li>
              <strong>Perfect Switch:</strong> o mesmo tabuleiro do Classic, com
              orçamento igual ao número ótimo. Sem dicas. Sem margem.
            </li>
            <li>
              <strong>Double Switch:</strong> dois tabuleiros e um orçamento
              compartilhado. Resolver um tabuleiro troca o foco para o outro.
            </li>
            <li>
              <strong>Infinite Switch:</strong> treino livre de 4 a 7 letras, com
              dicas liberadas e desfazer sem custo.
            </li>
          </ul>

          <h2>Estrelas, dicas e validação</h2>
          <p>
            Uma vitória no caminho ótimo vale <strong>3 estrelas</strong>. Até
            dois movimentos adicionais valem <strong>2 estrelas</strong>. Qualquer
            outra vitória dentro do limite vale <strong>1 estrela</strong>. Usar
            dica marca a partida como assistida e reduz a nota máxima para duas
            estrelas; a vitória perfeita exige caminho ótimo e nenhuma dica.
          </p>
          <p>
            O cliente valida cada jogada localmente para dar feedback imediato. Ao
            final de uma partida oficial, o histórico é reenviado ao servidor, que
            reproduz a sequência com o mesmo motor e o mesmo dicionário. O
            servidor nunca devolve a solução antes da hora.
          </p>

          <h2>Acessibilidade e atalhos</h2>
          <ul>
            <li>Teclado físico: letras, setas, Backspace, Enter e Escape.</li>
            <li>Leitores de tela recebem o estado de cada posição e o histórico.</li>
            <li>Alvos de toque de pelo menos 44 px e contraste alto nos dois temas.</li>
            <li>
              <code>prefers-reduced-motion</code> e a opção manual reduzem todas as
              animações.
            </li>
            <li>Som é opcional e começa desligado.</li>
          </ul>

          <h2>Dicionário e créditos</h2>
          <p>
            A lista lexical vem do projeto{" "}
            <a
              href="https://www.ime.usp.br/~pf/dicios/"
              target="_blank"
              rel="noreferrer"
            >
              br.ispell / IME-USP
            </a>
            , de Paulo Feofiloff e Ricardo Ueda Karpischek, licenciada em CC BY
            4.0. A frequência de uso vem do FrequencyWords (MIT). O TypeSwitch usa
            apenas formas normalizadas de 4 a 7 letras e mantém a grafia
            acentuada para exibição. Nenhuma IA generativa participa da execução
            do jogo.
          </p>

          <h2>Perguntas frequentes</h2>
          <div className="faq">
            {FAQ.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>

          <div className="closing__actions" style={{ justifyContent: "flex-start" }}>
            <Link href="/jogar" className="button button--primary">
              Jogar o Classic de hoje
            </Link>
            <Link href="/treinar" className="button button--ghost">
              Abrir o treino livre
            </Link>
          </div>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
