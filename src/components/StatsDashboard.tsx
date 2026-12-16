"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getAttempts, type Attempt } from "@/lib/storage/db";
import { computeStats, percent, type Statistics } from "@/lib/stats";
import { formatDateShort, formatDuration } from "@/core/time";
import { modeLabel } from "@/core/puzzle/catalog";

export function StatsDashboard() {
  const [attempts, setAttempts] = useState<Attempt[] | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState("");

  const load = () => {
    getAttempts()
      .then(setAttempts)
      .catch(() => setAttempts([]));
  };

  useEffect(load, []);

  const stats = useMemo<Statistics | null>(
    () => (attempts ? computeStats(attempts) : null),
    [attempts],
  );

  const maxStars = useMemo(() => {
    if (!stats) return 1;
    return Math.max(1, stats.stars["1"], stats.stars["2"], stats.stars["3"]);
  }, [stats]);

  const exportData = async () => {
    const { exportAllData } = await import("@/lib/storage/db");
    const data = await exportAllData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `typeswitch-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setFeedback("Dados exportados.");
  };

  const reset = async () => {
    const { clearAllData } = await import("@/lib/storage/db");
    await clearAllData();
    setConfirmReset(false);
    setFeedback("Dados apagados deste navegador.");
    load();
  };

  if (!stats) {
    return (
      <div className="stats-loading" aria-busy="true">
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--board" />
      </div>
    );
  }

  if (stats.played === 0) {
    return (
      <div className="empty-stats">
        <p className="eyebrow">Ainda em branco</p>
        <h2>Seu caderno começa na primeira partida.</h2>
        <p>
          O TypeSwitch guarda tudo localmente: sequência, estrelas, eficiência e
          histórico. Nada sai deste navegador.
        </p>
        <Link href="/jogar" className="button button--primary">
          Jogar o desafio de hoje
        </Link>
      </div>
    );
  }

  return (
    <div className="stats">
      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <span className="metric__label">Sequência atual</span>
          <strong>{stats.currentStreak}</strong>
          <span>dias consecutivos</span>
        </div>
        <div className="stat-card">
          <span className="metric__label">Partidas</span>
          <strong>{stats.played}</strong>
          <span>{stats.won} vitórias · {percent(stats.winRate)}</span>
        </div>
        <div className="stat-card">
          <span className="metric__label">Vitórias perfeitas</span>
          <strong>{stats.perfectWins}</strong>
          <span>sem dicas, no ótimo</span>
        </div>
        <div className="stat-card">
          <span className="metric__label">Maior sequência</span>
          <strong>{stats.maxStreak}</strong>
          <span>dias</span>
        </div>
      </div>

      <div className="stats-columns">
        <section className="panel">
          <h2 className="panel-title">Distribuição de estrelas</h2>
          <div className="star-chart">
            {(["3", "2", "1"] as const).map((value) => (
              <div key={value} className="star-chart__row">
                <span className="star-chart__label">
                  {value} <span aria-hidden="true">★</span>
                </span>
                <span className="star-chart__track">
                  <span
                    className="star-chart__bar"
                    style={{
                      width: `${Math.max(4, (stats.stars[value] / maxStars) * 100)}%`,
                    }}
                  />
                </span>
                <span className="star-chart__value">{stats.stars[value]}</span>
              </div>
            ))}
          </div>
          <p className="panel-copy">
            {stats.averageMoves > 0
              ? `Média de ${stats.averageMoves.toFixed(1)} movimentos por vitória. Eficiência média de ${percent(stats.averageEfficiency)} do ótimo.`
              : "As estrelas aparecem depois da primeira vitória."}
          </p>
        </section>

        <section className="panel">
          <h2 className="panel-title">Por modo</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Modo</th>
                <th scope="col">Jogadas</th>
                <th scope="col">Vitórias</th>
                <th scope="col">Perfeitas</th>
                <th scope="col">Média</th>
              </tr>
            </thead>
            <tbody>
              {(["classic", "perfect", "double", "infinite"] as const).map((mode) => {
                const value = stats.byMode[mode];
                return (
                  <tr key={mode}>
                    <th scope="row">{modeLabel(mode)}</th>
                    <td>{value.played}</td>
                    <td>{value.won}</td>
                    <td>{value.perfect}</td>
                    <td>{value.averageMoves ? value.averageMoves.toFixed(1) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="panel-copy">
            Partidas assistidas: {stats.assistedWins} · dicas usadas: {stats.hintsUsed} ·
            tempo total: {formatDuration(stats.totalTimeMs)}
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <h2 className="panel-title">Últimas partidas</h2>
          <span className="panel-counter">{attempts!.length} registros</span>
        </div>
        <ol className="recent-list">
          {attempts!.slice(0, 12).map((attempt) => (
            <li key={attempt.id}>
              <span className="recent-list__date">
                {attempt.date ? formatDateShort(attempt.date) : "treino"}
              </span>
              <span className="recent-list__mode">{modeLabel(attempt.mode)}</span>
              <span className={`recent-list__result ${attempt.won ? "is-win" : "is-loss"}`}>
                {attempt.won ? `${attempt.stars}★` : "—"}
              </span>
              <span className="recent-list__moves">
                {attempt.movesSpent}/{attempt.moveLimit}
              </span>
              <span className="recent-list__badge">
                {attempt.official ? "oficial" : "arquivo/treino"}
                {attempt.assisted ? " · assistida" : ""}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel panel--muted data-panel">
        <h2 className="panel-title">Seus dados</h2>
        <p className="panel-copy">
          Tudo é armazenado no IndexedDB deste navegador. Você pode exportar um JSON,
          apagar tudo ou simplesmente continuar sem cadastro.
        </p>
        <div className="panel-actions">
          <button type="button" className="button button--ghost" onClick={exportData}>
            Exportar JSON
          </button>
          {!confirmReset ? (
            <button type="button" className="button button--danger-ghost" onClick={() => setConfirmReset(true)}>
              Apagar dados
            </button>
          ) : (
            <>
              <button type="button" className="button button--danger" onClick={reset}>
                Confirmar exclusão
              </button>
              <button type="button" className="button button--text" onClick={() => setConfirmReset(false)}>
                Cancelar
              </button>
            </>
          )}
        </div>
        <p aria-live="polite" className="muted">{feedback}</p>
      </section>
    </div>
  );
}
