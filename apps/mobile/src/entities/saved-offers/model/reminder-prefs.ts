// The user's reminder choice, kept on the phone. `asked` says the first-save question has been
// answered (yes or not now), so it is never asked twice; `enabled` is the current On/Off.

const STORAGE_VERSION = 1;

export type ReminderPrefs = { enabled: boolean; asked: boolean };

export const DEFAULT_REMINDER_PREFS: ReminderPrefs = { enabled: false, asked: false };

/** Anything unexpected (nothing saved, broken JSON, wrong types, old format) means the defaults. */
export function parseReminderPrefs(raw: string | null): ReminderPrefs {
  if (raw === null) return DEFAULT_REMINDER_PREFS;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return DEFAULT_REMINDER_PREFS;
  }
  if (typeof json !== "object" || json === null) return DEFAULT_REMINDER_PREFS;
  const { version, enabled, asked } = json as Record<string, unknown>;
  if (version !== STORAGE_VERSION) return DEFAULT_REMINDER_PREFS;
  if (typeof enabled !== "boolean" || typeof asked !== "boolean") {
    return DEFAULT_REMINDER_PREFS;
  }
  // Turned on without ever being asked cannot happen through the app; read it as not asked.
  return { enabled, asked: asked || enabled };
}

export function serializeReminderPrefs(prefs: ReminderPrefs): string {
  return JSON.stringify({ version: STORAGE_VERSION, ...prefs });
}
