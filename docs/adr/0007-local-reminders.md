# 0007 - Reminders before a saved offer ends

Status: Accepted - 2026-12-26 (owner approved the plan with: reminder 09:00 Tbilisi time the day before, our own question before the system prompt, new package expo-notifications; push for new offers parked)

## Context

Slice 5.3 lets a person save offers on the phone. An offer that ends is the moment a reminder is useful. The server stores nothing per user (CLAUDE.md), and a server push would need an address for each phone (a device token), which breaks that rule.

## Options considered

1. **No reminders.** Simple, but a saved offer can end unnoticed.
2. **Server push ("your offer ends tomorrow").** Needs a device token per user stored on the server, an account-like record, and an ADR on how it is protected. Rejected for now.
3. **Local notifications scheduled on the phone.** The phone's own clock fires them. No server, no token, nothing leaves the phone. **Chosen.**

## Decision

1. **Local only.** `expo-notifications` is used only to schedule local notifications. The app never asks for a push token. The config plugin is set with `enableRemoteNotifications: false` when the plugin is added for a real build (the Expo docs say this skips the push entitlement for apps that use only local notifications).
2. **When:** 09:00 Tbilisi time (a fixed UTC+4) the day before the offer's last valid day. If that moment has passed, 09:00 on the last day. If that has passed too, or the end date is unknown, no reminder.
3. **Our question first.** On the first save of an offer that would get a reminder, the app asks, in its own words, whether to remind. Only "Yes" shows the iPhone's permission prompt (iOS shows it once). "Not now" leaves reminders Off and the question is not asked again. Saving never depends on the answer. Settings has an On/Off row and, if the system blocks notifications, a link to the iPhone Settings.
4. **The phone and the saved list are kept equal by a pure plan.** Each scheduled reminder has an identifier that holds the offer, the kind, the exact moment and the language (`offer-reminder:<slug>:<kind>:<ms>:<lang>`). A function compares what should be scheduled with what is, and returns what to add and what to cancel. It runs at app start and after every change, one run at a time. A changed end date or language gives a new identifier, so the old one is cancelled. Identifiers that are not ours are left alone.
5. **At most 60 pending.** iOS limits pending local notifications (I recall 64; the Expo pages read for this slice do not state it, so this is unverified). Only the 60 soonest-ending are scheduled; the rest are added at later app starts.
6. **A tap opens the offer.** The slug in the notification is checked with the same slug rule as any outside input before it becomes a route.
7. **The web preview** uses a development-only stand-in so the flow can be tried in a browser. In a release web build reminders are not supported and their UI is not drawn.

## Consequences

- Reminders cannot be delivered while the phone is off at 09:00 (iOS delivers when it is next on, but this was not tested).
- Text is written when the reminder is scheduled, in the app language at that time; a language switch reschedules them at the next run.
- Not tested yet: delivery, the permission prompt and tapping a notification on a real iPhone. Android needs a notification channel; it is not set up because Android is not a target yet.
- New offers for "your cards" by server push stays parked: it needs a device token per user, so it needs its own ADR before any work.
