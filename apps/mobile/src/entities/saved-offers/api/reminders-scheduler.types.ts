// What the app needs from the phone's notification system. The real one (expo-notifications) is
// in reminders-scheduler.ts; the web preview uses reminders-scheduler.web.ts. Keeping this small
// means the rest of the app never imports a notification library directly.

export type ReminderPermission = {
  granted: boolean;
  /** False once the user said no in the iPhone's own prompt: only Settings can change it. */
  canAskAgain: boolean;
};

export type ScheduledReminder = {
  id: string;
  at: Date;
  title: string;
  body: string;
  /** The offer to open when the notification is tapped. */
  slug: string;
};

export interface ReminderScheduler {
  /** False where notifications cannot be scheduled (a release web build). The UI hides then. */
  supported: boolean;
  getPermission(): Promise<ReminderPermission>;
  /** Shows the system prompt (iOS shows it once). Returns the answer. */
  requestPermission(): Promise<ReminderPermission>;
  listIds(): Promise<string[]>;
  schedule(reminder: ScheduledReminder): Promise<void>;
  cancel(id: string): Promise<void>;
  /** Developer check: a notification in a few seconds, not tied to any offer. */
  scheduleTest(title: string, body: string, seconds: number): Promise<void>;
}
