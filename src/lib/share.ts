import type { Attempt } from "@/lib/storage/db";
import { modeLabel } from "@/core/puzzle/catalog";

const GREEN = "🟩";
const PURPLE = "🟪";
const YELLOW = "🟨";

function gridFor(board: { words: string[]; target: string }): string[] {
  const rows: string[] = [];
  for (let index = 1; index < board.words.length; index += 1) {
    const word = board.words[index]!;
    const target = board.target;
    const row = [...word]
      .map((letter, position) => (letter === target[position] ? GREEN : PURPLE))
      .join("");
    rows.push(row);
  }
  return rows;
}

export interface ShareInput {
  attempt: Pick<
    Attempt,
    "number" | "mode" | "won" | "stars" | "movesSpent" | "moveLimit" | "assisted" | "boards"
  >;
  streak?: number;
  url?: string;
}

export function buildShareText({ attempt, streak, url }: ShareInput): string {
  const label = modeLabel(attempt.mode);
  const header = `TypeSwitch #${String(attempt.number).padStart(3, "0")} — ${label}`;
  const lines: string[] = [header, ""];

  if (attempt.boards && attempt.boards.length > 0) {
    for (const board of attempt.boards) {
      lines.push(...gridFor(board));
      if (attempt.boards.length > 1) lines.push("");
    }
  } else {
    lines.push(attempt.won ? GREEN.repeat(5) : YELLOW.repeat(5));
  }

  const status = attempt.won
    ? `${attempt.movesSpent}/${attempt.moveLimit} movimentos | ${"★".repeat(attempt.stars)}${"☆".repeat(3 - attempt.stars)}`
    : `Não concluído | ${attempt.movesSpent}/${attempt.moveLimit} movimentos`;
  lines.push(status);
  if (attempt.assisted && attempt.won) lines.push("Resolução assistida");
  if (streak && streak > 0) lines.push(`Sequência: ${streak} ${streak === 1 ? "dia" : "dias"} 🔥`);
  lines.push("", "Uma letra muda tudo.", url ?? "typeswitch.app");
  return lines.join("\n");
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export async function shareResult(input: ShareInput): Promise<"shared" | "copied" | "failed"> {
  const text = buildShareText(input);
  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share({ title: "TypeSwitch", text });
      return "shared";
    } catch {
      // Usuário cancelou; tentamos copiar como fallback silencioso.
    }
  }
  return (await copyText(text)) ? "copied" : "failed";
}
