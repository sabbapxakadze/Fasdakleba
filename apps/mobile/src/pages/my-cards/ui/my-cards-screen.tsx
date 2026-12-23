import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

import { ChooseCards } from "@/features/choose-cards";

export function MyCardsScreen() {
  const { t } = useTranslation();
  return (
    <>
      <Stack.Screen options={{ title: t("myCards.title") }} />
      <ChooseCards />
    </>
  );
}
