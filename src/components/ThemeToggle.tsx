"use client";

import { usePreferences } from "./ThemeProvider";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { resolvedTheme, toggleTheme } = usePreferences();
  const label =
    resolvedTheme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro";
  return (
    <button
      type="button"
      className={compact ? "icon-button" : "icon-button icon-button--labelled"}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true" className="theme-glyph">
        {resolvedTheme === "dark" ? "☾" : "☀"}
      </span>
      {!compact && <span className="icon-button__label">{resolvedTheme === "dark" ? "Escuro" : "Claro"}</span>}
    </button>
  );
}
