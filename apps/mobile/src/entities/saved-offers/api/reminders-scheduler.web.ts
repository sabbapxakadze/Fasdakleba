import type {
  ReminderPermission,
  ReminderScheduler,
  ScheduledReminder,
} from "./reminders-scheduler.types";

// The web preview cannot show iPhone notifications. In development builds this stand-in keeps the
// permission and the scheduled reminders in the browser's local storage, like a phone keeps them
// across restarts, and exposes them as `globalThis.__fasdakleba_reminders()`. That lets the whole
// flow (the question, the Settings switch, scheduling, cancelling, the check at app start) be
// tried in a browser. In a release web build `supported` is false and the reminder UI is not
// drawn, so the app never claims to remind anyone where it cannot.

const PERMISSION_KEY = "fasdakleba.dev-notification-permission";
const SCHEDULE_KEY = "fasdakleba.dev-notification-schedule";

type Stored = Omit<ScheduledReminder, "id" | "at"> & { at: string };

function read(): Record<string, Stored> {
  try {
    return JSON.parse(localStorage.getItem(SCHEDULE_KEY) ?? "{}") as Record<
      string,
      Stored
    >;
  } catch {
    return {};
  }
}
function write(all: Record<string, Stored>): void {
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(all));
}

if (__DEV__) {
  (globalThis as Record<string, unknown>).__fasdakleba_reminders = () =>
    Object.entries(read()).map(([id, r]) => ({ id, ...r }));
}

export const scheduler: ReminderScheduler = {
  supported: __DEV__,
  getPermission: async (): Promise<ReminderPermission> => ({
    granted: localStorage.getItem(PERMISSION_KEY) === "granted",
    canAskAgain: true,
  }),
  requestPermission: async (): Promise<ReminderPermission> => {
    localStorage.setItem(PERMISSION_KEY, "granted");
    return { granted: true, canAskAgain: true };
  },
  listIds: async () => Object.keys(read()),
  schedule: async ({ id, at, ...rest }) => {
    write({ ...read(), [id]: { ...rest, at: at.toISOString() } });
  },
  cancel: async (id) => {
    const all = read();
    delete all[id];
    write(all);
  },
  scheduleTest: async () => undefined,
};

// (Fewer parameters than the native version is fine for callers: extra arguments are ignored.)
export function useNotificationTap(): void {}
