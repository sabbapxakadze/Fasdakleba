import { useQuery, useQueryClient } from "@tanstack/react-query";

import { DEFAULT_REMINDER_PREFS, type ReminderPrefs } from "../model/reminder-prefs";
import { loadReminderPrefs, saveReminderPrefs } from "./reminder-prefs-storage";
import { scheduler } from "./reminders-scheduler";

const PREFS_KEY = ["reminder-prefs"] as const;
const PERMISSION_KEY = ["reminder-permission"] as const;

/**
 * The reminder choice (kept on the phone) and the system permission behind it. `enable` asks the
 * system for permission when it can; the choice is only On when permission was granted. A failed
 * save goes back to the previous choice instead of pretending.
 */
export function useReminderPrefs() {
  const queryClient = useQueryClient();
  const prefsQuery = useQuery({
    queryKey: PREFS_KEY,
    queryFn: loadReminderPrefs,
    staleTime: Infinity,
    gcTime: Infinity,
    enabled: scheduler.supported,
  });
  const permissionQuery = useQuery({
    queryKey: PERMISSION_KEY,
    queryFn: () => scheduler.getPermission(),
    enabled: scheduler.supported,
    // The user can change it in the iPhone's Settings, so look again when a screen asks.
    staleTime: 0,
  });

  const prefs: ReminderPrefs = prefsQuery.data ?? DEFAULT_REMINDER_PREFS;

  async function save(next: ReminderPrefs): Promise<void> {
    const previous = queryClient.getQueryData<ReminderPrefs>(PREFS_KEY) ?? prefs;
    queryClient.setQueryData(PREFS_KEY, next);
    try {
      await saveReminderPrefs(next);
    } catch {
      queryClient.setQueryData(PREFS_KEY, previous);
    }
  }

  return {
    supported: scheduler.supported,
    isLoaded: prefsQuery.isSuccess,
    prefs,
    permission: permissionQuery.data,
    /** Turns reminders On if the system allows it. Returns whether they are now on. */
    async enable(): Promise<boolean> {
      let permission = await scheduler.getPermission();
      if (!permission.granted && permission.canAskAgain) {
        permission = await scheduler.requestPermission();
      }
      queryClient.setQueryData(PERMISSION_KEY, permission);
      await save({ enabled: permission.granted, asked: true });
      return permission.granted;
    },
    /** Turns reminders Off (or answers "Not now"). Either way the question is not asked again. */
    async disable(): Promise<void> {
      await save({ enabled: false, asked: true });
    },
    async refreshPermission(): Promise<void> {
      await permissionQuery.refetch();
    },
  };
}
