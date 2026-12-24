import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";

import { darkTheme, lightTheme, type Theme } from "./themes";
import {
  resolveThemeName,
  type ThemeName,
  type ThemePreference,
} from "./theme-preference";
import { saveThemePreference } from "./theme-storage";

type ThemeContextValue = {
  theme: Theme;
  /** The theme in use right now: the choice, or what the phone says when the choice is system. */
  name: ThemeName;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * `initialPreference` is loaded from the phone BEFORE this first renders (in the root layout,
 * behind the splash screen), so the first frame is already in the right theme.
 */
export function ThemeProvider({
  initialPreference,
  children,
}: {
  initialPreference: ThemePreference;
  children: ReactNode;
}) {
  const [preference, setPreferenceState] = useState(initialPreference);
  const system = useColorScheme(); // live: changes when the iPhone switches light/dark

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    void saveThemePreference(next);
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const name = resolveThemeName(preference, system);
    return {
      theme: name === "dark" ? darkTheme : lightTheme,
      name,
      preference,
      setPreference,
    };
  }, [preference, system, setPreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}
