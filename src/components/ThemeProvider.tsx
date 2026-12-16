"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeSetting = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

interface Preferences {
  theme: ThemeSetting;
  resolvedTheme: ResolvedTheme;
  sound: boolean;
  reducedMotion: boolean;
  setTheme: (theme: ThemeSetting) => void;
  toggleTheme: () => void;
  setSound: (value: boolean) => void;
  setReducedMotion: (value: boolean) => void;
}

const PreferencesContext = createContext<Preferences | null>(null);

const THEME_KEY = "ts-theme";
const SOUND_KEY = "ts-sound";
const MOTION_KEY = "ts-reduced-motion";

function systemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolve(theme: ThemeSetting): ResolvedTheme {
  return theme === "system" ? systemTheme() : theme;
}

function applyTheme(theme: ThemeSetting): ResolvedTheme {
  const value = resolve(theme);
  document.documentElement.dataset.theme = value;
  document.documentElement.style.colorScheme = value;
  return value;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeSetting>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [sound, setSoundState] = useState(false);
  const [reducedMotion, setReducedMotionState] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const storedTheme = (localStorage.getItem(THEME_KEY) as ThemeSetting | null) ?? "system";
      setThemeState(storedTheme);
      setSoundState(localStorage.getItem(SOUND_KEY) === "true");
      setReducedMotionState(localStorage.getItem(MOTION_KEY) === "true");
      setResolvedTheme(applyTheme(storedTheme));
    });

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((localStorage.getItem(THEME_KEY) ?? "system") === "system") {
        setResolvedTheme(applyTheme("system"));
      }
    };
    media.addEventListener("change", onChange);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", onChange);
    };
  }, []);

  const setTheme = useCallback((value: ThemeSetting) => {
    localStorage.setItem(THEME_KEY, value);
    setThemeState(value);
    setResolvedTheme(applyTheme(value));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const setSound = useCallback((value: boolean) => {
    localStorage.setItem(SOUND_KEY, String(value));
    setSoundState(value);
  }, []);

  const setReducedMotion = useCallback((value: boolean) => {
    localStorage.setItem(MOTION_KEY, String(value));
    setReducedMotionState(value);
    document.documentElement.classList.toggle("reduce-motion", value);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      sound,
      reducedMotion,
      setTheme,
      toggleTheme,
      setSound,
      setReducedMotion,
    }),
    [theme, resolvedTheme, sound, reducedMotion, setTheme, toggleTheme, setSound, setReducedMotion],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): Preferences {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences precisa estar dentro de ThemeProvider.");
  return context;
}
