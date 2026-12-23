import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";

import { applySavedLanguage } from "@/shared/i18n"; // importing it also starts translations

// Keep the splash screen up until the saved language is applied, so a Georgian user never sees
// a flash of English on start.
void SplashScreen.preventAutoHideAsync();

// One cache for the whole app. Created once at module level so it survives re-renders.
const queryClient = new QueryClient();

export default function RootLayout() {
  const [ready, setReady] = useState(false);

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
