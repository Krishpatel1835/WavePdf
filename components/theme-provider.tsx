"use client";

import * as React from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
});

const STORAGE_KEY = "wavepdf-theme";
const THEME_EVENT = "wavepdf:theme-change";

function readTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // storage unavailable (private mode)
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = React.useSyncExternalStore(
    React.useCallback((onStoreChange) => {
      const mql = window.matchMedia("(prefers-color-scheme: dark)");
      const onMediaChange = () => onStoreChange();
      mql.addEventListener("change", onMediaChange);
      window.addEventListener("storage", onStoreChange);
      window.addEventListener(THEME_EVENT, onStoreChange);
      return () => {
        mql.removeEventListener("change", onMediaChange);
        window.removeEventListener("storage", onStoreChange);
        window.removeEventListener(THEME_EVENT, onStoreChange);
      };
    }, []),
    readTheme,
    (): Theme => "light"
  );

  const setTheme = React.useCallback((t: Theme) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, t);
    } catch {
      // storage unavailable (private mode)
    }
    applyTheme(t);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return React.useContext(ThemeContext);
}
