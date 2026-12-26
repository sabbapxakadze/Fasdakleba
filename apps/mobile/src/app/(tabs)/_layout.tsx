import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { useTranslation } from "react-i18next";

import { useFirstRun } from "@/entities/my-cards";
import { icons, TabBar, useTheme } from "@/shared/ui";

// This folder is the FSD `app` layer, where navigation lives. The four tabs are the routes in
// this folder; the TabBar from shared/ui only draws them and reports taps.
const TAB_KEYS = ["index", "saved", "my-cards", "settings"] as const;
type TabKey = (typeof TAB_KEYS)[number];
const TAB_ICONS = {
  index: icons.Percent,
  saved: icons.Bookmark,
  "my-cards": icons.CreditCard,
  settings: icons.Settings,
} as const;

export default function TabsLayout() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const firstRun = useFirstRun();

  if (!firstRun.isLoaded) return null; // a few milliseconds while the phone's storage is read
  // A user who was never asked about their cards goes to the welcome screen first.
  if (firstRun.needsWelcome) return <Redirect href="/welcome" />;

  const titles: Record<TabKey, string> = {
    index: t("offers.title"),
    saved: t("saved.title"),
    "my-cards": t("myCards.title"),
    settings: t("settings.title"),
  };

  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.color.bg.bar,
          borderBottomColor: theme.color.border.hairline,
        },
        headerTintColor: theme.color.accent,
        headerTitleStyle: { color: theme.color.text.primary },
        sceneStyle: { backgroundColor: theme.color.bg.page },
      }}
      tabBar={({ state, navigateToTab }) => {
        const active = state.routes[state.index]?.name as TabKey | undefined;
        return (
          <TabBar
            tabs={TAB_KEYS.map((key) => ({
              key,
              label: titles[key],
              icon: TAB_ICONS[key],
            }))}
            active={active ?? "index"}
            onChange={(key) => {
              const route = state.routes.find((r) => r.name === key);
              if (route) navigateToTab(route.key);
            }}
          />
        );
      }}
    >
      {TAB_KEYS.map((key) => (
        <Tabs.Screen key={key} name={key} options={{ title: titles[key] }} />
      ))}
    </Tabs>
  );
}
