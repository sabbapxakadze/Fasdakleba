import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { Button, Screen, space, Text } from "@/shared/ui";

// The last-resort screen when drawing a screen failed. It says nothing about the cause (an error
// message would mean nothing to a person and could expose internals) and offers one action.
export function CrashScreen({ retry }: { retry: () => void }) {
  const { t } = useTranslation();
  return (
    <Screen>
      <View style={styles.center}>
        <Text variant="title" weight="semibold" accessibilityRole="header">
          {t("crash.title")}
        </Text>
        <Text tone="muted">{t("crash.body")}</Text>
        <Button label={t("crash.retry")} onPress={retry} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", gap: space.md, padding: space.lg },
});
