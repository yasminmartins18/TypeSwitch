import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { GameScreen } from "@/components/game/GameScreen";
import {
  getDoubleByDate,
  isValidDate,
  todayInSaoPaulo,
} from "@/core/puzzle/catalog";

export const metadata: Metadata = {
  title: "Double do arquivo",
};

export default async function DoubleArchivePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  if (!isValidDate(date)) notFound();
  const today = todayInSaoPaulo();
  if (date === today) redirect("/double");
  const puzzle = getDoubleByDate(date);
  if (!puzzle || date > today) notFound();
  return <GameScreen puzzle={puzzle} official={false} />;
}
