import { Redirect } from "expo-router";

import { useFirstRun } from "@/entities/my-cards";
import { HomeScreen } from "@/pages/home";

// This folder is the FSD `app` layer, where navigation lives. The first screen decides: a user
// who was never asked about their cards goes to the welcome screen, everyone else sees home.
export default function Index() {
  const firstRun = useFirstRun();

  if (!firstRun.isLoaded) return null; // a few milliseconds while the phone's storage is read
  if (firstRun.needsWelcome) return <Redirect href="/welcome" />;
  return <HomeScreen />;
}
