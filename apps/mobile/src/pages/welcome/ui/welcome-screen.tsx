import { Stack, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button, StyleSheet, Text, View } from "react-native";

import { useFirstRun, useMyCards } from "@/entities/my-cards";
import { ChooseCards } from "@/features/choose-cards";

// Shown once, the first time the app opens. The user can choose cards or skip; either way the
// app does not ask again. Skipping means all offers are shown (changed later from the offers
// screen).
export function WelcomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const firstRun = useFirstRun();
  const mine = useMyCards();

  async function finish() {
    await firstRun.finish();
    router.replace("/");
  }

  return (
    <View style={styles.container}>
      {/* No back button or swipe: the only ways out are Continue and Skip. */}
      <Stack.Screen
        options={{
          title: t("welcome.title"),
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <View style={styles.list}>
        <ChooseCards />
      </View>
      <View style={styles.footer}>
        <Text style={styles.small}>{t("welcome.note")}</Text>
        <Button
          title={mine.cards.length > 0 ? t("welcome.continue") : t("welcome.skip")}
          onPress={() => void finish()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { flex: 1 },
  footer: {
    padding: 16,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    alignItems: "center",
  },
  small: { fontSize: 12 },
});
