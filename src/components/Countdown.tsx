"use client";

import { useEffect, useState } from "react";
import { msUntilNextSaoPauloMidnight } from "@/core/time";

function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

export function Countdown({ compact = false }: { compact?: boolean }) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(msUntilNextSaoPauloMidnight());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className={`countdown${compact ? " countdown--compact" : ""}`} aria-live="off">
      <span className="countdown__label">Próximo desafio em</span>
      <span className="countdown__clock">{remaining === null ? "--:--:--" : formatClock(remaining)}</span>
    </span>
  );
}
