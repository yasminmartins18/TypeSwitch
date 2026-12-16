import type { Metadata } from "next";
import { GameScreen } from "@/components/game/GameScreen";
import { SeasonBreak } from "@/components/SeasonBreak";
import {
  classicPuzzles,
  getClassicByDate,
  getPerfectByDate,
  todayInSaoPaulo,
} from "@/core/puzzle/catalog";

export const metadata: Metadata = {
  title: "Perfect Switch de hoje",
  description: "Resolva o desafio no número exato de movimentos. Sem dicas, sem margem.",
};

export default function PerfectTodayPage() {
  const today = todayInSaoPaulo();
  const base = getClassicByDate(today);
  if (!base) {
    const latest = classicPuzzles[classicPuzzles.length - 1]!;
    return (
      <SeasonBreak
        title="Perfect Switch volta com o próximo desafio."
        message="O modo Perfect usa o mesmo tabuleiro do Classic, mas com o orçamento exato. Jogue o último desafio enquanto a próxima temporada não chega."
        puzzle={latest}
        href={`/perfect/${latest.date}`}
      />
    );
  }
  const puzzle = getPerfectByDate(today)!;
  return <GameScreen puzzle={puzzle} official />;
}
