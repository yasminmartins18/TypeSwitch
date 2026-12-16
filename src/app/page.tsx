import Link from "next/link";
import type { Metadata } from "next";
import {
  classicPuzzles,
  doublePuzzles,
  getClassicByDate,
  getDoubleByDate,
  getPerfectByDate,
  LAST_DATE,
  todayInSaoPaulo,
} from "@/core/puzzle/catalog";
import { difficultyLabel } from "@/core/graph/difficulty";
import { dictionary } from "@/core/dictionary/pt-br";
import { formatDatePtBr } from "@/core/time";
import { LetterMorph } from "@/components/LetterMorph";
import { LocalStatsTeaser } from "@/components/LocalStatsTeaser";
import { Countdown } from "@/components/Countdown";

export const metadata: Metadata = {
  title: "TypeSwitch — uma letra muda tudo",
  alternates: { canonical: "/" },
};

const MODES = [
  {
    href: "/jogar",
    code: "01",
    title: "Classic",
    text: "O desafio diário. Um tabuleiro, um orçamento de movimentos e três estrelas para quem encontra o caminho mais curto.",
    meta: "1 desafio por dia",
  },
  {
    href: "/perfect",
    code: "02",
    title: "Perfect",
    text: "Sem dicas e sem folga: o limite é exatamente o número ótimo de movimentos. Para quem já pensa em ladders.",
    meta: "precisão absoluta",
  },
  {
    href: "/double",
    code: "03",
    title: "Double",
    text: "Dois tabuleiros ao mesmo tempo, um orçamento compartilhado. Cada movimento precisa valer por dois.",
    meta: "2 tabuleiros",
  },
  {
    href: "/treinar",
    code: "04",
    title: "Infinite",
    text: "Treino livre com dicas liberadas, desfazer sem custo e quantos desafios você quiser.",
    meta: "sem pressão",
  },
];

export default function HomePage() {
  const today = todayInSaoPaulo();
  const daily = getClassicByDate(today) ?? classicPuzzles[classicPuzzles.length - 1]!;
  const perfect = getPerfectByDate(daily.date!) ?? null;
  const double = getDoubleByDate(daily.date!) ?? doublePuzzles[doublePuzzles.length - 1]!;
  const isToday = daily.date === today;
  const start = dictionary.display(daily.boards[0]!.start).toUpperCase();
  const target = dictionary.display(daily.boards[0]!.target).toUpperCase();
  const doubleStart = dictionary.display(double.boards[0]!.start).toUpperCase();
  const doubleTarget = dictionary.display(double.boards[0]!.target).toUpperCase();

  return (
    <main className="page home">
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow">
              {isToday ? "Desafio de hoje" : "Último desafio publicado"} ·{" "}
              {formatDatePtBr(daily.date!)}
            </p>
            <h1 className="hero__title">
              Uma letra
              <br />
              muda <em>tudo.</em>
            </h1>
            <p className="hero__lede">
              Transforme uma palavra em outra trocando uma única letra por vez.
              Encontre o caminho mais curto, respeite o orçamento e descubra por que
              cada letra importa.
            </p>
            <div className="hero__actions">
              <Link href="/jogar" className="button button--primary button--large">
                Jogar o Classic #{String(daily.number).padStart(3, "0")}
              </Link>
              <Link href="/como-jogar" className="button button--ghost button--large">
                Como funciona
              </Link>
            </div>
            <div className="hero__meta">
              <span>
                <strong>{classicPuzzles.length}</strong> desafios no arquivo
              </span>
              <span className="hero__dot" aria-hidden="true" />
              <span>5 letras · português brasileiro</span>
            </div>
          </div>

          <div className="hero__visual">
            <div className="hero__stage">
              <div className="hero__stage-label">exemplo</div>
              <LetterMorph />
              <p className="hero__stage-caption">
                uma letra por movimento. sempre.
              </p>
            </div>
            <div className="hero__ticker" aria-hidden="true">
              <span>CASA</span>
              <span>CAMA</span>
              <span>CANA</span>
              <span>CARA</span>
              <span>CARO</span>
              <span>CABO</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container daily-band" aria-labelledby="daily-title">
        <div className="daily-card">
          <div className="daily-card__top">
            <div>
              <p className="eyebrow">
                {isToday ? "Hoje no TypeSwitch" : "Catálogo encerrado em " + formatDatePtBr(LAST_DATE)}
              </p>
              <h2 id="daily-title" className="daily-card__title">
                {start} <span aria-hidden="true">→</span> {target}
              </h2>
            </div>
            <div className="daily-card__badges">
              <span className={`difficulty difficulty--${daily.difficulty}`}>
                {difficultyLabel(daily.difficulty)}
              </span>
              <span className="badge">{daily.moveLimit} movimentos</span>
            </div>
          </div>
          <div className="daily-card__body">
            <p>
              O objetivo é chegar em <strong>{target}</strong> sem estourar o
              orçamento. O caminho ótimo tem{" "}
              <strong>{daily.optimalMoves} movimentos</strong>. Você consegue repetir?
            </p>
            <div className="daily-card__actions">
              <Link href="/jogar" className="button button--primary">
                {isToday ? "Jogar agora" : "Jogar o último desafio"}
              </Link>
              <Link href={`/perfect`} className="button button--ghost">
                Tentar no Perfect
              </Link>
            </div>
          </div>
          <div className="daily-card__footer">
            <Countdown />
            <span className="daily-card__timezone">vira à meia-noite, horário de Brasília</span>
          </div>
        </div>

        <div className="side-stack">
          <div className="mini-card">
            <p className="eyebrow">Hoje também</p>
            <h3>Double Switch</h3>
            <p>
              {doubleStart} → {doubleTarget}
              <br />
              <span>e mais um tabuleiro escondido no orçamento.</span>
            </p>
            <Link href="/double" className="button button--text">
              Abrir Double →
            </Link>
          </div>
          <LocalStatsTeaser />
        </div>
      </section>

      <section className="container section" aria-labelledby="modes-title">
        <div className="section__heading">
          <p className="eyebrow">Quatro maneiras de jogar</p>
          <h2 id="modes-title" className="section__title">
            Escolha o seu <em>ritmo.</em>
          </h2>
        </div>
        <div className="mode-grid">
          {MODES.map((mode) => (
            <Link key={mode.href} href={mode.href} className="mode-card">
              <span className="mode-card__code">{mode.code}</span>
              <h3>{mode.title}</h3>
              <p>{mode.text}</p>
              <span className="mode-card__meta">{mode.meta} ↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section section--ink" aria-labelledby="how-title">
        <div className="container">
          <div className="section__heading">
            <p className="eyebrow">Sem mistério</p>
            <h2 id="how-title" className="section__title">
              A regra cabe em uma <em>linha.</em>
            </h2>
          </div>
          <div className="how-grid">
            <div className="how-step">
              <span className="how-step__number">1</span>
              <h3>Leia as pontas</h3>
              <p>
                A palavra inicial e o destino estão sempre visíveis. A distância
                mínima é a sua bússola.
              </p>
            </div>
            <div className="how-step">
              <span className="how-step__number">2</span>
              <h3>Troque uma letra</h3>
              <p>
                Selecione uma posição e digite outra letra. A palavra resultante
                precisa existir no dicionário PT-BR.
              </p>
            </div>
            <div className="how-step">
              <span className="how-step__number">3</span>
              <h3>Chegue ao destino</h3>
              <p>
                Qualquer caminho válido vence. Três estrelas para quem usa exatamente
                o número ótimo de movimentos.
              </p>
            </div>
          </div>
          <div className="how-action">
            <Link href="/como-jogar" className="button button--paper">
              Ver regras completas
            </Link>
            <span>tutorial de 2 minutos · sem cadastro</span>
          </div>
        </div>
      </section>

      <section className="container section" aria-labelledby="promise-title">
        <div className="section__heading">
          <p className="eyebrow">Feito para durar</p>
          <h2 id="promise-title" className="section__title">
            Pequeno no tamanho.
            <br />
            <em>Grande no hábito.</em>
          </h2>
        </div>
        <div className="promise-grid">
          <div>
            <h3>Offline de verdade</h3>
            <p>
              Depois da primeira visita, o jogo abre sem internet. O desafio do dia e
              o seu progresso ficam no navegador.
            </p>
          </div>
          <div>
            <h3>Sem cadastro</h3>
            <p>
              Nada de e-mail, senha ou tela de login. Sua primeira partida começa em
              dois toques.
            </p>
          </div>
          <div>
            <h3>Português de verdade</h3>
            <p>
              Dicionário versionado, acentos preservados na exibição e aceitos na
              digitação sem custar movimento.
            </p>
          </div>
          <div>
            <h3>Acessível por padrão</h3>
            <p>
              Teclado físico, leitores de tela, contraste alto, movimento reduzido e
              alvos de toque generosos.
            </p>
          </div>
        </div>
      </section>

      <section className="container closing">
        <p className="eyebrow">O próximo passo é seu</p>
        <h2>
          Qual é o caminho
          <br />
          <em>mais curto?</em>
        </h2>
        <div className="closing__actions">
          <Link href="/jogar" className="button button--primary button--large">
            Começar o desafio
          </Link>
          <Link href="/arquivo" className="button button--ghost button--large">
            Explorar o arquivo
          </Link>
        </div>
        {perfect && (
          <p className="closing__note">
            O Perfect de hoje espera por você. {perfect.moveLimit} movimentos. nem um a
            mais.
          </p>
        )}
      </section>
    </main>
  );
}
