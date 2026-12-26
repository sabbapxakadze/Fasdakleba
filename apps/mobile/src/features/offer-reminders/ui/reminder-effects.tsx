import { slugSchema } from "@fasdakleba/contracts";
import { useRootNavigationState, useRouter } from "expo-router";
import { useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";

import { todayInTbilisi } from "@/entities/offer";
import {
  syncReminders,
  useNotificationTap,
  useReminderPrefs,
  useSavedOffers,
} from "@/entities/saved-offers";
import { localized, pickLanguage } from "@/shared/i18n";

/**
 * Draws nothing. Mounted once at the root, it (1) keeps the phone's scheduled reminders equal to
 * the saved offers and the On/Off choice, at app start and after every change, and (2) opens the
 * offer when a reminder is tapped.
 */
export function ReminderEffects() {
  const { t, i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const router = useRouter();
  const navigationReady = Boolean(useRootNavigationState()?.key);
  const saved = useSavedOffers(todayInTbilisi(new Date()));
  const reminders = useReminderPrefs();

  useEffect(() => {
    if (!reminders.supported || !saved.isLoaded || !reminders.isLoaded) return;
    void syncReminders({
      saved: saved.saved,
      enabled: reminders.prefs.enabled,
      language,
      textFor: (item, offer) => ({
        title: t(item.kind === "today" ? "reminder.today" : "reminder.tomorrow", {
          title: localized(offer.titleKa, offer.titleEn, language),
        }),
        body: `${localized(offer.bank.nameKa, offer.bank.nameEn, language)} - ${localized(
          offer.merchant.nameKa,
          offer.merchant.nameEn,
          language,
        )}`,
      }),
    });
    // `t` and the hook results are new objects each render; the data they carry is listed.
  }, [
    saved.saved,
    saved.isLoaded,
    reminders.isLoaded,
    reminders.prefs.enabled,
    reminders.supported,
    language,
  ]);

  // The slug travels inside the notification, so it is checked like any other outside input
  // before it becomes a route.
  const open = useCallback(
    (slug: string) => {
      if (!slugSchema.safeParse(slug).success) return;
      router.push({ pathname: "/offer/[slug]", params: { slug } });
    },
    [router],
  );
  useNotificationTap(open, navigationReady);

  return null;
}
