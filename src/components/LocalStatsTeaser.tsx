"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAttempts } from "@/lib/storage/db";
import { computeStats, type Statistics } from "@/lib/stats";

export function LocalStatsTeaser() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getAttempts()
      .then((attempts) => {
        if (!cancelled) setStats(computeStats(attempts));
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loaded) {
    return (
      <div className="local-teaser local-teaser--loading" aria-hidden="true">
        <span className="skeleton skeleton--line" />
        <span className="skeleton skeleton--line" />
      </div>
    );
  }

  if (!stats || stats.played === 0) {
    return (
      <div className="local-teaser">
        <p className="eyebrow">Seu caderno</p>
        <p className="local-teaser__empty">
          Nenhuma partida ainda. O primeiro desafio é o mais fácil de começar.
        </p>
        <Link href="/jogar" className="button button--text">
          Fazer o desafio de hoje →
        </Link>
      </div>
    );
  }

  return (
    <div className="local-teaser">
      <p className="eyebrow">Seu caderno</p>
      <div className="local-teaser__numbers">
        <span>
          <strong>{stats.currentStreak}</strong>
          <small>sequência</small>
        </span>
        <span>
          <strong>{stats.played}</strong>
          <small>partidas</small>
        </span>
        <span>
          <strong>{stats.perfectWins}</strong>
          <small>perfeitas</small>
        </span>
      </div>
      <Link href="/estatisticas" className="button button--text">
        Ver estatísticas →
      </Link>
    </div>
  );
}
