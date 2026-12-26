import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, View } from "react-native";

import { LanguageSwitcher } from "@/features/change-language";
import { ThemeSwitcher } from "@/features/change-theme";
import { ReminderSetting, TestReminderLink } from "@/features/offer-reminders";
import { errorText } from "@/shared/api/error-text";
import { fetchHealth } from "@/shared/api/fetch-health";
import { getApiUrl } from "@/shared/config/api-url";
import { Screen, space, Text, TextLink } from "@/shared/ui";

// The API check is a developer diagnostic (slice 2.3): it shows whether the phone reaches the
// server. It is only drawn in development builds, together with the two developer pages.
type ApiState =
  | { kind: "loading" }
  | { kind: "ok"; timestamp: string }
  | { kind: "error"; error: unknown };

export function SettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.group}>
          <Text variant="footnote" tone="muted" accessibilityRole="header">
            {t("settings.language")}
          </Text>
          <LanguageSwitcher />
        </View>
        <View style={styles.group}>
          <Text variant="footnote" tone="muted" accessibilityRole="header">
            {t("settings.theme")}
          </Text>
          <ThemeSwitcher />
        </View>
        <ReminderSetting />
        {__DEV__ ? (
          <View style={styles.group}>
            <Text variant="footnote" tone="muted" accessibilityRole="header">
              {t("settings.developer")}
            </Text>
            <ApiCheck />
            <TestReminderLink />
            <TextLink
              label={t("settings.openGlyphs")}
              onPress={() => router.push("/glyphs")}
            />
            <TextLink
              label="Design system"
              onPress={() => router.push("/design-system")}
            />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function ApiCheck() {
  const { t } = useTranslation();
  const [api, setApi] = useState<ApiState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetchHealth(getApiUrl())
      .then((health) => !cancelled && setApi({ kind: "ok", timestamp: health.timestamp }))
      .catch((error: unknown) => {
        if (!cancelled) setApi({ kind: "error", error });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Text variant="subhead" tone="muted">
      {api.kind === "loading"
        ? t("api.checking")
        : api.kind === "ok"
          ? t("api.reachable", { time: api.timestamp })
          : t("api.failed", { message: errorText(t, api.error) })}
    </Text>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.xl },
  group: { gap: space.sm },
});
