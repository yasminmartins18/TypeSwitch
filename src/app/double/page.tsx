import type { Metadata } from "next";
import { GameScreen } from "@/components/game/GameScreen";
import { SeasonBreak } from "@/components/SeasonBreak";
import {
  doublePuzzles,
  getDoubleByDate,
  todayInSaoPaulo,
} from "@/core/puzzle/catalog";

export const metadata: Metadata = {
  title: "Double Switch de hoje",
  description: "Dois tabuleiros, um orçamento compartilhado. O desafio duplo do TypeSwitch.",
};

export default function DoubleTodayPage() {
  const today = todayInSaoPaulo();
  const puzzle = getDoubleByDate(today);
  if (!puzzle) {
    const latest = doublePuzzles[doublePuzzles.length - 1]!;
    return (
      <SeasonBreak
        title="O próximo Double está a caminho."
        message="Dois tabuleiros e um orçamento só. Jogue o último Double publicado enquanto preparamos o próximo."
        puzzle={latest}
        href={`/double/${latest.date}`}
      />
    );
  }
  return <GameScreen puzzle={puzzle} official />;
}
