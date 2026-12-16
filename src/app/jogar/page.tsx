import type { Metadata } from "next";
import { GameScreen } from "@/components/game/GameScreen";
import { SeasonBreak } from "@/components/SeasonBreak";
import {
  classicPuzzles,
  getDailyPuzzle,
  todayInSaoPaulo,
} from "@/core/puzzle/catalog";

export const metadata: Metadata = {
  title: "Classic Switch de hoje",
  description: "O desafio diário do TypeSwitch: transforme uma palavra em outra trocando uma letra por vez.",
};

export default function PlayTodayPage() {
  const today = todayInSaoPaulo();
  const puzzle = getDailyPuzzle(today);

  if (!puzzle) {
    const latest = classicPuzzles[classicPuzzles.length - 1]!;
    return (
      <SeasonBreak
        title="O próximo desafio ainda está sendo preparado."
        message="Os desafios são gerados e validados antes da publicação. Enquanto isso, o último desafio e o arquivo completo continuam abertos."
        puzzle={latest}
        href={`/jogar/${latest.date}`}
      />
    );
  }

  return <GameScreen puzzle={puzzle} official />;
}
