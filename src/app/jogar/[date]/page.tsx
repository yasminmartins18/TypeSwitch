import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { GameScreen } from "@/components/game/GameScreen";
import {
  getClassicByDate,
  isValidDate,
  todayInSaoPaulo,
} from "@/core/puzzle/catalog";

export const metadata: Metadata = {
  title: "Desafio do arquivo",
};

export default async function PlayArchivePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  if (!isValidDate(date)) notFound();
  const today = todayInSaoPaulo();
  if (date === today) redirect("/jogar");
  const puzzle = getClassicByDate(date);
  if (!puzzle || date > today) notFound();
  return <GameScreen puzzle={puzzle} official={false} />;
}
