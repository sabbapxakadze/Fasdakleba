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
    const worthAsking =
      !wasSaved &&
      reminderScheduler.supported &&
      reminders.isLoaded &&
      !reminders.prefs.asked &&
      reminderTime(offer.endsOn, new Date()) !== null;
    // Ask only once the offer is really saved: after a failed save there is nothing to remind about.
    saved.toggle(offer, worthAsking ? () => setAsking(true) : undefined);
  }

  const dialog = (
    <>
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
      <Dialog
        visible={saved.saveFailed}
        title={t("saved.notSavedTitle")}
        message={t("saved.notSavedBody")}
        primary={{ label: t("common.ok"), onPress: saved.clearSaveFailed }}
      />
    </>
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
