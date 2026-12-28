import { Stack, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { Button, Screen, space, Text } from "@/shared/ui";

// Shown for an address the app does not have (a mistyped or old link). Plain words and one way
// out, instead of the library's English default screen.
export function NotFoundScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Screen>
      {/* The heading below is the title; a header would say the same thing twice. */}
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.center}>
        <Text variant="title" weight="semibold" accessibilityRole="header">
          {t("notFound.title")}
        </Text>
        <Text tone="muted">{t("notFound.body")}</Text>
        <Button label={t("notFound.home")} onPress={() => router.replace("/")} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", gap: space.md, padding: space.lg },
});
