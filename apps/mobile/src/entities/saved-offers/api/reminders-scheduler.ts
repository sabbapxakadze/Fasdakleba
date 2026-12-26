import * as Notifications from "expo-notifications";
import { useEffect, useRef } from "react";

import type { ReminderScheduler } from "./reminders-scheduler.types";

// The real scheduler: local notifications on the phone, through expo-notifications. Only LOCAL
// notifications are used. Nothing here asks for a push token, so no address that identifies this
// phone is ever created or sent anywhere.

// Shown as a banner even while the app is open (without this the system would swallow it).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export const scheduler: ReminderScheduler = {
  supported: true,

  async getPermission() {
    const p = await Notifications.getPermissionsAsync();
    return { granted: p.granted, canAskAgain: p.canAskAgain };
  },

  async requestPermission() {
    const p = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: false, allowSound: true },
    });
    return { granted: p.granted, canAskAgain: p.canAskAgain };
  },

  async listIds() {
    return (await Notifications.getAllScheduledNotificationsAsync()).map(
      (request) => request.identifier,
    );
  },

  async schedule({ id, at, title, body, slug }) {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title, body, data: { slug } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  },

  async cancel(id) {
    await Notifications.cancelScheduledNotificationAsync(id);
  },

  async scheduleTest(title, body, seconds) {
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
      },
    });
  },
};

/**
 * Calls `onSlug` once for each tap on one of our notifications (also the tap that opened the app
 * from closed). `ready` waits until navigation can accept a push. The slug is data inside the
 * notification, so the caller must still check it before using it.
 */
export function useNotificationTap(onSlug: (slug: string) => void, ready: boolean) {
  const response = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !response) return;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const key = `${response.notification.request.identifier}:${response.notification.date}`;
    if (handled.current === key) return;
    handled.current = key;
    const slug = response.notification.request.content.data?.slug;
    if (typeof slug === "string") onSlug(slug);
  }, [response, ready, onSlug]);
}
