"use client";
import setGlobalColorTheme, { DEFAULT_THEME_COLOR, THEMES } from "@/lib/theme-colors";
import { useTheme, type ThemeProviderProps } from "next-themes";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";


const ThemeContext = createContext<ThemeColorStateParams>(
  {} as ThemeColorStateParams,
);

function useThemeColorStore() {
  const subscribe = useCallback((onStoreChange: () => void) => {
    const handler = (e: StorageEvent) => {
      if (e.key === "themeColor") onStoreChange();
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const getSnapshot = useCallback(
    () => {
      try {
        const key = localStorage.getItem("themeColor");
        if (key && Object.hasOwn(THEMES, key)) return key as ThemeColors;
      } catch { /* Storage may be disabled. */ }
      return DEFAULT_THEME_COLOR;
    },
    [],
  );

  const getServerSnapshot = useCallback(() => DEFAULT_THEME_COLOR as ThemeColors, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function useIsMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export default function ThemeDataProvider({ children }: ThemeProviderProps) {
  const isMounted = useIsMounted();
  const storedThemeColor = useThemeColorStore();
  const { resolvedTheme } = useTheme();

  const setThemeColor = useCallback((color: ThemeColors) => {
    localStorage.setItem("themeColor", color);
    window.dispatchEvent(
      new StorageEvent("storage", { key: "themeColor", newValue: color }),
    );
  }, []);

  useEffect(() => {
    if (isMounted && resolvedTheme) {
      const mode = resolvedTheme === "dark" ? "dark" : "light";
      setGlobalColorTheme(mode, storedThemeColor);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEMES[storedThemeColor][mode].background);
    }
  }, [storedThemeColor, resolvedTheme, isMounted]);


  return (
    <ThemeContext.Provider
      value={{ themeColor: storedThemeColor, setThemeColor }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  return useContext(ThemeContext);
}