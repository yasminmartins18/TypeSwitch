"use client";

import { useEffect, useState } from "react";
import { playWin, unlockAudio } from "@/lib/sound";
import { usePreferences } from "./ThemeProvider";

export function SoundToggle({ compact = false }: { compact?: boolean }) {
  const { sound, setSound } = usePreferences();
  const [announce, setAnnounce] = useState("");
  useEffect(() => {
    if (!announce) return;
    const timer = setTimeout(() => setAnnounce(""), 2000);
    return () => clearTimeout(timer);
  }, [announce]);

  return (
    <>
      <button
        type="button"
        className={compact ? "icon-button" : "icon-button icon-button--labelled"}
        aria-pressed={sound}
        aria-label={sound ? "Desativar sons" : "Ativar sons"}
        title={sound ? "Som ligado" : "Som desligado"}
        onClick={() => {
          const next = !sound;
          setSound(next);
          if (next) {
            unlockAudio();
            playWin();
            setAnnounce("Sons ativados");
          } else {
            setAnnounce("Sons desativados");
          }
        }}
      >
        <span aria-hidden="true" className="theme-glyph">
          {sound ? "♪" : "∅"}
        </span>
        {!compact && <span className="icon-button__label">{sound ? "Som" : "Mudo"}</span>}
      </button>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </>
  );
}
