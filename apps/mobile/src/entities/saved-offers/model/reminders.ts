import type { Language } from "@/shared/i18n/language";

import type { SavedOffer } from "./saved-offers";

// Pure rules for "remind me before a saved offer ends" (slice 5.4). Nothing here touches the
// phone's notification system; the adapter in api/ does that. So every rule is tested here.

/** The reminder arrives at 09:00 Tbilisi time. Georgia is UTC+4 all year (see todayInTbilisi). */
export const REMINDER_HOUR_TBILISI = 9;
const TBILISI_UTC_OFFSET_HOURS = 4;

/**
 * iOS keeps only a limited number of pending local notifications (I recall 64; the Expo pages
 * I read do not state it, so this is unverified). Only the soonest-ending offers are scheduled;
 * the rest are added at later app starts as they come closer.
 */
export const MAX_SCHEDULED_REMINDERS = 60;

export type ReminderKind = "tomorrow" | "today";

const PREFIX = "offer-reminder:";
const ID_PATTERN = /^offer-reminder:([a-z0-9-]+):(today|tomorrow):(\d+):(en|ka)$/;

/** 09:00 Tbilisi time on `day` (YYYY-MM-DD) plus `plusDays`, as milliseconds since the epoch. */
function nineAm(day: string, plusDays: number): number {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(
    y ?? 1970,
    (m ?? 1) - 1,
    (d ?? 1) + plusDays,
    REMINDER_HOUR_TBILISI - TBILISI_UTC_OFFSET_HOURS,
  );
}

/**
 * When to remind about an offer ending on `endsOn` (its last valid day), given the moment `now`:
 * 09:00 Tbilisi time the day before. If that moment has already passed, 09:00 on the last day.
 * If that has passed too, or the end date is unknown, there is no reminder.
 */
export function reminderTime(
  endsOn: string | null,
  now: Date,
): { at: Date; kind: ReminderKind } | null {
  if (endsOn === null) return null;
  const before = nineAm(endsOn, -1);
  if (before > now.getTime()) return { at: new Date(before), kind: "tomorrow" };
  const onTheDay = nineAm(endsOn, 0);
  if (onTheDay > now.getTime()) return { at: new Date(onTheDay), kind: "today" };
  return null;
}

/**
 * The identifier of a scheduled reminder. It carries the offer, the kind, the exact moment and
 * the language of its text, so a changed end date or a language switch gives a NEW identifier
 * and the old one is cancelled, with no need to read the schedule back from the phone.
 */
export function reminderId(
  slug: string,
  kind: ReminderKind,
  at: Date,
  language: Language,
): string {
  return `${PREFIX}${slug}:${kind}:${at.getTime()}:${language}`;
}

export function isReminderId(id: string): boolean {
  return id.startsWith(PREFIX);
}

export function parseReminderId(id: string): { slug: string; kind: ReminderKind } | null {
  const match = ID_PATTERN.exec(id);
  if (!match) return null;
  return { slug: match[1] as string, kind: match[2] as ReminderKind };
}

export type ReminderItem = {
  id: string;
  slug: string;
  at: Date;
  kind: ReminderKind;
};

/**
 * Compares what SHOULD be scheduled with what IS scheduled (`scheduledIds`, as read from the
 * phone) and returns what to add and what to cancel. Run at app start and after every change,
 * so the phone and the saved list cannot drift apart. Identifiers that are not ours are left
 * alone. With reminders off, everything of ours is cancelled.
 */
export function planReminders(input: {
  saved: readonly SavedOffer[];
  scheduledIds: readonly string[];
  now: Date;
  enabled: boolean;
  language: Language;
}): { toSchedule: ReminderItem[]; toCancel: string[] } {
  const { saved, scheduledIds, now, enabled, language } = input;

  const wanted: ReminderItem[] = enabled
    ? saved
        .flatMap(({ offer }) => {
          const when = reminderTime(offer.endsOn, now);
          return when
            ? [
                {
                  id: reminderId(offer.slug, when.kind, when.at, language),
                  slug: offer.slug,
                  at: when.at,
                  kind: when.kind,
                },
              ]
            : [];
        })
        .sort((a, b) => a.at.getTime() - b.at.getTime() || (a.slug < b.slug ? -1 : 1))
        .slice(0, MAX_SCHEDULED_REMINDERS)
    : [];

  const ours = scheduledIds.filter(isReminderId);
  const wantedIds = new Set(wanted.map((item) => item.id));
  const have = new Set(ours);
  return {
    toSchedule: wanted.filter((item) => !have.has(item.id)),
    toCancel: ours.filter((id) => !wantedIds.has(id)),
  };
}
