import type { Language } from "@/shared/i18n/language";

import { planReminders, type ReminderItem } from "../model/reminders";
import type { SavedOffer } from "../model/saved-offers";
import { scheduler } from "./reminders-scheduler";

// Runs one after another: two overlapping runs could both see "not scheduled yet" and schedule
// twice. Each run reads the phone's real schedule first, so the last run always converges.
let queue: Promise<void> = Promise.resolve();

/**
 * Makes the phone's scheduled reminders match the saved offers: cancels what is stale, schedules
 * what is missing. Safe to call as often as needed. It never throws (a notification problem must
 * not break saving an offer). `textFor` builds the words, in the language the app has now.
 */
export function syncReminders(input: {
  saved: readonly SavedOffer[];
  enabled: boolean;
  language: Language;
  textFor: (
    item: ReminderItem,
    offer: SavedOffer["offer"],
  ) => { title: string; body: string };
}): Promise<void> {
  queue = queue.then(() => run(input)).catch(() => undefined);
  return queue;
}

async function run({
  saved,
  enabled,
  language,
  textFor,
}: Parameters<typeof syncReminders>[0]): Promise<void> {
  if (!scheduler.supported) return;
  // Reminders are only on while the system still allows them (the user may have revoked it).
  const allowed = enabled && (await scheduler.getPermission()).granted;
  const plan = planReminders({
    saved,
    scheduledIds: await scheduler.listIds(),
    now: new Date(),
    enabled: allowed,
    language,
  });
  for (const id of plan.toCancel) await scheduler.cancel(id);
  const bySlug = new Map(saved.map((entry) => [entry.offer.slug, entry.offer]));
  for (const item of plan.toSchedule) {
    const offer = bySlug.get(item.slug);
    if (!offer) continue;
    const { title, body } = textFor(item, offer);
    await scheduler.schedule({ id: item.id, at: item.at, title, body, slug: item.slug });
  }
}
