import type { Offer } from "@fasdakleba/contracts";
import { describe, expect, it } from "vitest";

import {
  DEFAULT_REMINDER_PREFS,
  parseReminderPrefs,
  serializeReminderPrefs,
} from "@/entities/saved-offers/model/reminder-prefs";
import {
  isReminderId,
  MAX_SCHEDULED_REMINDERS,
  parseReminderId,
  planReminders,
  reminderId,
  reminderTime,
} from "@/entities/saved-offers/model/reminders";
import type { SavedOffer } from "@/entities/saved-offers/model/saved-offers";

// Why these tests exist: a reminder that fires on the wrong day, after an offer ended, or twice,
// or that is never cancelled after the user un-saves, would mislead a person about money or just
// be annoying. 09:00 in Tbilisi is 05:00 UTC (a fixed UTC+4), and everything that decides WHEN
// and WHAT to schedule is plain code, so it is proved here without a phone.
const at = (iso: string) => new Date(iso);

describe("reminderTime", () => {
  it("is 09:00 Tbilisi (05:00 UTC) the day before the last day", () => {
    const r = reminderTime("2026-12-29", at("2026-12-26T10:00:00Z"));
    expect(r?.kind).toBe("tomorrow");
    expect(r?.at.toISOString()).toBe("2026-12-28T05:00:00.000Z");
  });

  it("crosses month and year ends", () => {
    expect(reminderTime("2027-01-01", at("2026-12-26T00:00:00Z"))?.at.toISOString()).toBe(
      "2026-12-31T05:00:00.000Z",
    );
    expect(reminderTime("2028-03-01", at("2028-02-01T00:00:00Z"))?.at.toISOString()).toBe(
      "2028-02-29T05:00:00.000Z", // 2028 is a leap year
    );
  });

  it("falls back to 09:00 on the last day when the day-before moment has passed", () => {
    // Saved on the day before, at 10:00 Tbilisi (06:00 UTC), after the 09:00 moment.
    const r = reminderTime("2026-12-29", at("2026-12-28T06:00:00Z"));
    expect(r?.kind).toBe("today");
    expect(r?.at.toISOString()).toBe("2026-12-29T05:00:00.000Z");
  });

  it("gives nothing when both moments have passed, or the end date is unknown", () => {
    expect(reminderTime("2026-12-29", at("2026-12-29T05:00:00Z"))).toBeNull(); // exactly 09:00
    expect(reminderTime("2026-12-29", at("2026-12-30T00:00:00Z"))).toBeNull();
    expect(reminderTime(null, at("2026-12-26T00:00:00Z"))).toBeNull();
  });

  it("does not schedule a moment that is exactly now", () => {
    expect(reminderTime("2026-12-29", at("2026-12-28T05:00:00Z"))?.kind).toBe("today");
  });
});

describe("reminder identifiers", () => {
  it("round-trips, and tells ours from other notifications", () => {
    const id = reminderId("shop-deal", "tomorrow", at("2026-12-28T05:00:00Z"), "ka");
    expect(isReminderId(id)).toBe(true);
    expect(parseReminderId(id)).toEqual({ slug: "shop-deal", kind: "tomorrow" });
    expect(isReminderId("something-else")).toBe(false);
    expect(parseReminderId("offer-reminder:Bad Slug:today:1:en")).toBeNull();
    expect(parseReminderId("offer-reminder:a:today:1:fr")).toBeNull();
  });
});

function saved(slug: string, endsOn: string | null): SavedOffer {
  const offer = {
    slug,
    titleKa: "ა",
    titleEn: "A",
    conditionsKa: null,
    conditionsEn: null,
    bank: { slug: "b", nameKa: "ბ", nameEn: "B" },
    merchant: { slug: "m", nameKa: "მ", nameEn: "M", categorySlug: "fuel" },
    benefitType: "cashback_percent",
    benefitValue: 5,
    maxBenefitGel: null,
    minSpendGel: null,
    channel: "both",
    startsOn: null,
    endsOn,
    sourceUrl: "https://example.com/x",
    lastVerifiedAt: "2026-12-20T00:00:00.000Z",
    eligibility: [{ type: "bank_cards" }],
    matchedCards: [],
    isSample: true,
  } satisfies Offer;
  return { offer, savedAt: "2026-12-26T00:00:00.000Z" };
}

const NOW = at("2026-12-26T10:00:00Z");
const plan = (
  list: SavedOffer[],
  scheduledIds: string[] = [],
  extra: Partial<{ enabled: boolean; language: "en" | "ka" }> = {},
) =>
  planReminders({
    saved: list,
    scheduledIds,
    now: NOW,
    enabled: true,
    language: "en",
    ...extra,
  });

describe("planReminders", () => {
  it("schedules one reminder per saved offer that has a future moment, soonest first", () => {
    const p = plan([
      saved("late", "2027-02-01"),
      saved("none", null),
      saved("soon", "2026-12-28"),
    ]);
    expect(p.toSchedule.map((i) => i.slug)).toEqual(["soon", "late"]);
    expect(p.toCancel).toEqual([]);
  });

  it("does nothing when the phone already has exactly the right reminders", () => {
    const first = plan([saved("a", "2026-12-30")]);
    const again = plan(
      [saved("a", "2026-12-30")],
      first.toSchedule.map((i) => i.id),
    );
    expect(again).toEqual({ toSchedule: [], toCancel: [] });
  });

  it("cancels the reminder of an offer that is no longer saved or has ended", () => {
    const first = plan([saved("a", "2026-12-30"), saved("b", "2026-12-31")]);
    const ids = first.toSchedule.map((i) => i.id);
    const unsaved = plan([saved("b", "2026-12-31")], ids);
    expect(unsaved.toCancel).toHaveLength(1);
    expect(parseReminderId(unsaved.toCancel[0] ?? "")?.slug).toBe("a");
    const ended = plan([saved("a", "2026-12-25"), saved("b", "2026-12-31")], ids);
    expect(ended.toCancel.map((id) => parseReminderId(id)?.slug)).toEqual(["a"]);
  });

  it("replaces the reminder when the end date or the language changes", () => {
    const old = plan([saved("a", "2026-12-30")]).toSchedule.map((i) => i.id);
    const moved = plan([saved("a", "2027-01-05")], old);
    expect(moved.toCancel).toEqual(old);
    expect(moved.toSchedule).toHaveLength(1);
    const ka = plan([saved("a", "2026-12-30")], old, { language: "ka" });
    expect(ka.toCancel).toEqual(old);
    expect(ka.toSchedule[0]?.id.endsWith(":ka")).toBe(true);
  });

  it("cancels all of ours and schedules nothing when reminders are off, and leaves other ids alone", () => {
    const ids = plan([saved("a", "2026-12-30")]).toSchedule.map((i) => i.id);
    const off = plan([saved("a", "2026-12-30")], [...ids, "not-ours"], {
      enabled: false,
    });
    expect(off.toSchedule).toEqual([]);
    expect(off.toCancel).toEqual(ids);
  });

  it("cancels a damaged identifier of ours instead of keeping it for ever", () => {
    const p = plan([], ["offer-reminder:broken"]);
    expect(p.toCancel).toEqual(["offer-reminder:broken"]);
  });

  it("schedules at most MAX_SCHEDULED_REMINDERS, keeping the soonest", () => {
    const many = Array.from({ length: MAX_SCHEDULED_REMINDERS + 15 }, (_, i) =>
      saved(
        `o-${String(i).padStart(3, "0")}`,
        `2027-03-${String((i % 28) + 1).padStart(2, "0")}`,
      ),
    );
    const p = plan(many);
    expect(p.toSchedule).toHaveLength(MAX_SCHEDULED_REMINDERS);
    const times = p.toSchedule.map((i) => i.at.getTime());
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    const latestKept = Math.max(...times);
    const dropped = many.filter(
      (s) => !p.toSchedule.some((i) => i.slug === s.offer.slug),
    );
    for (const d of dropped) {
      const t = reminderTime(d.offer.endsOn, NOW)?.at.getTime() ?? 0;
      expect(t).toBeGreaterThanOrEqual(latestKept);
    }
  });
});

describe("reminder preferences", () => {
  it("round-trips and falls back to the defaults for anything damaged", () => {
    const prefs = { enabled: true, asked: true };
    expect(parseReminderPrefs(serializeReminderPrefs(prefs))).toEqual(prefs);
    for (const raw of [
      null,
      "{bad",
      "7",
      "null",
      JSON.stringify({ version: 2, enabled: true, asked: true }),
      JSON.stringify({ version: 1, enabled: "yes", asked: true }),
    ]) {
      expect(parseReminderPrefs(raw)).toEqual(DEFAULT_REMINDER_PREFS);
    }
  });

  it("reads 'on but never asked' as asked, so the question is not shown again", () => {
    expect(
      parseReminderPrefs(JSON.stringify({ version: 1, enabled: true, asked: false })),
    ).toEqual({ enabled: true, asked: true });
  });
});
