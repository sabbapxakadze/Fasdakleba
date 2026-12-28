import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";

import { ReminderEffects } from "@/features/offer-reminders";
import { CrashScreen } from "@/pages/crash";
import { applySavedLanguage } from "@/shared/i18n"; // importing it also starts translations
import { useAppFonts } from "@/shared/ui/fonts/use-app-fonts";
import {
  loadThemePreference,
  ThemeProvider,
  useTheme,
  type ThemePreference,
} from "@/shared/ui/theme";

// Keep the splash screen up until the saved language is applied, the fonts are loaded and the
// saved theme is read, so nobody sees a flash of the wrong language, font or theme on start.
void SplashScreen.preventAutoHideAsync();

// One cache for the whole app. Created once at module level so it survives re-renders.
const queryClient = new QueryClient();

// expo-router shows this instead of a blank or broken screen when something fails while drawing.
// It may run before the providers above exist, so it brings its own theme provider.
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <ThemeProvider initialPreference="system">
      <CrashScreen retry={retry} />
    </ThemeProvider>
  );
}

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
        <ThemedStack />
        <ReminderEffects />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

// The header, the page behind every screen and the status bar follow the theme. This is the one
// place the navigation chrome is coloured, so dark mode reaches every screen.
function ThemedStack() {
  const { theme, name } = useTheme();
  return (
    <>
      <StatusBar style={name === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.color.bg.bar },
          // The native stack header draws a white line under itself; in dark mode it glared.
          headerShadowVisible: false,
          headerTintColor: theme.color.accent,
          headerTitleStyle: { color: theme.color.text.primary },
          contentStyle: { backgroundColor: theme.color.bg.page },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
