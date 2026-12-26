import type { Offer } from "@fasdakleba/contracts";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { todayInTbilisi } from "@/entities/offer";
import {
  reminderScheduler,
  reminderTime,
  useReminderPrefs,
  useSavedOffers,
} from "@/entities/saved-offers";
import { Dialog } from "@/shared/ui";

/**
 * The "save this offer" action, used by the Offers tab, the Saved tab and the detail screen.
 * Saving works on its own. The first time someone saves an offer that has a reminder date, it
 * also asks (once, in our own words) whether to remind them before saved offers end; only a
 * "Yes" shows the iPhone's own permission prompt, which iOS allows only once. Render `dialog`
 * somewhere in the screen.
 */
export function useSaveOffer() {
  const { t } = useTranslation();
  const saved = useSavedOffers(todayInTbilisi(new Date()));
  const reminders = useReminderPrefs();
  const [asking, setAsking] = useState(false);

  function toggle(offer: Offer) {
    const wasSaved = saved.isSaved(offer.slug);
    saved.toggle(offer);
    const worthAsking =
      !wasSaved &&
      reminderScheduler.supported &&
      reminders.isLoaded &&
      !reminders.prefs.asked &&
      reminderTime(offer.endsOn, new Date()) !== null;
    if (worthAsking) setAsking(true);
  }

  const dialog = (
    <Dialog
      visible={asking}
      title={t("reminder.askTitle")}
      message={t("reminder.askBody")}
      primary={{
        label: t("reminder.askYes"),
        onPress: () => {
          setAsking(false);
          void reminders.enable();
        },
      }}
      secondary={{
        label: t("reminder.askNo"),
        onPress: () => {
          setAsking(false);
          void reminders.disable();
        },
      }}
    />
  );

  return {
    isSaved: saved.isSaved,
    isFull: saved.isFull,
    saveFailed: saved.saveFailed,
    saved: saved.saved,
    isLoaded: saved.isLoaded,
    toggle,
    refresh: saved.refresh,
    dialog,
  };
}
