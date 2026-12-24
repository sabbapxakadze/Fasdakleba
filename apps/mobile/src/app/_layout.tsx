import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";

import { applySavedLanguage } from "@/shared/i18n"; // importing it also starts translations
import { useAppFonts } from "@/shared/ui/fonts/use-app-fonts";
import {
  loadThemePreference,
  ThemeProvider,
  type ThemePreference,
} from "@/shared/ui/theme";

// Keep the splash screen up until the saved language is applied, the fonts are loaded and the
// saved theme is read, so nobody sees a flash of the wrong language, font or theme on start.
void SplashScreen.preventAutoHideAsync();

// One cache for the whole app. Created once at module level so it survives re-renders.
const queryClient = new QueryClient();

export default function RootLayout() {
  const [languageReady, setLanguageReady] = useState(false);
  const [themePreference, setThemePreference] = useState<ThemePreference | null>(null);
  const fontsReady = useAppFonts();
  const ready = languageReady && fontsReady && themePreference !== null;

  useEffect(() => {
    void applySavedLanguage().finally(() => setLanguageReady(true));
    void loadThemePreference().then(setThemePreference);
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready || themePreference === null) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider initialPreference={themePreference}>
        <Stack />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
