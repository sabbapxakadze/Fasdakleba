import { Stack, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { useFirstRun, useMyCards } from "@/entities/my-cards";
import { ChooseCards } from "@/features/choose-cards";
import { Button, Screen, space, Text, useTheme } from "@/shared/ui";

// Shown once, the first time the app opens. The user can choose cards or skip; either way the
// app does not ask again. Skipping means all offers are shown (changed later from the offers
// screen).
export function WelcomeScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const router = useRouter();
  const firstRun = useFirstRun();
  const mine = useMyCards();

  async function finish() {
    await firstRun.finish();
    router.replace("/");
  }

  return (
    <Screen>
      {/* No back button or swipe: the only ways out are Continue and Skip. */}
      <Stack.Screen
        options={{
          title: t("welcome.title"),
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <View style={styles.intro}>
        <Text>{t("welcome.intro")}</Text>
      </View>
      <View style={styles.list}>
        <ChooseCards />
      </View>
      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.color.bg.bar,
            borderTopColor: theme.color.border.hairline,
          },
        ]}
      >
        <Text variant="footnote" tone="muted">
          {t("welcome.note")}
        </Text>
        <Button
          label={mine.cards.length > 0 ? t("welcome.continue") : t("welcome.skip")}
          onPress={() => void finish()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { paddingHorizontal: space.lg, paddingTop: space.lg },
  list: { flex: 1 },
  footer: {
    padding: space.lg,
    gap: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
