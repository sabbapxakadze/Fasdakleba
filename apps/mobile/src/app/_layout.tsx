import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";

import { applySavedLanguage } from "@/shared/i18n"; // importing it also starts translations
import { useAppFonts } from "@/shared/ui/fonts/use-app-fonts";

// Keep the splash screen up until the saved language is applied and the fonts are loaded, so a
// Georgian user never sees a flash of English or of the wrong font on start.
void SplashScreen.preventAutoHideAsync();

// One cache for the whole app. Created once at module level so it survives re-renders.
const queryClient = new QueryClient();

export default function RootLayout() {
  const [languageReady, setReady] = useState(false);
  const fontsReady = useAppFonts();
  const ready = languageReady && fontsReady;

  useEffect(() => {
    void applySavedLanguage().finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <Stack />
    </QueryClientProvider>
  );
}
