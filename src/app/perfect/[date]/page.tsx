import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { GameScreen } from "@/components/game/GameScreen";
import {
  getClassicByDate,
  getPerfectByDate,
  isValidDate,
  todayInSaoPaulo,
} from "@/core/puzzle/catalog";

export const metadata: Metadata = {
  title: "Perfect do arquivo",
};

export default async function PerfectArchivePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  if (!isValidDate(date)) notFound();
  const today = todayInSaoPaulo();
  if (date === today) redirect("/perfect");
  const base = getClassicByDate(date);
  if (!base || date > today) notFound();
  return <GameScreen puzzle={getPerfectByDate(date)!} official={false} />;
}
