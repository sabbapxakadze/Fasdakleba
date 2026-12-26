# Roadmap

Each phase is a set of vertical slices. A slice goes through every layer it touches and ends in a reviewable state. Work one slice at a time. Mark slices `[x]` as they land and keep "Current phase" in `CLAUDE.md` accurate.

Status as of 2026-12-21: plan approved by the owner. No code yet. Order agreed: everything local first (backend, then the iPhone app), hosting added later in deploy slices, as in FlowDesc's Phase 9.

Model: FlowDesc (`C:\Users\User\Desktop\ProjectManagement`). Its phases 0 and 1 are the model for phases 0 and 1 here, and its Phase 9 plan is the model for Phase 7.

## Gates (things outside our control)

- **Bank replies** (TBC, Bank of Georgia, Liberty; Credo not yet contacted). Gate for real data and any public release. Not a gate for building.
- **Lawyer review** of the open legal questions in the research report. Gate for any public release.
- **Company and developer accounts** (Apple needs a legal entity to be safe; Google Play cannot take payments from Georgia). Gate for store release only.

## Phase 0 - Foundations (no features)

Goal: the rules, the skeleton and the checks exist before any feature.

- [x] pnpm workspace, TypeScript project references, shared eslint and prettier (slice 0.1, 2026-12-21; `packages/contracts` exists with the health schema)
- [x] Local Postgres: a least-privilege role and two databases (development and test); `.env.example` committed, `.env` ignored (slice 0.2, 2026-12-21; `db:check` connected to both `fasdakleba_dev` and `fasdakleba_test` as role `fasdakleba`)
- [x] `apps/api` boots: Express, pino, request IDs, Zod-validated env, `/api/health` that does not touch the database (slice 0.2, 2026-12-21)
- [x] `packages/contracts` wired into the API, proven by one shared schema (the API validates its own health response with it; the error response shape is a contract too)
- [x] Vitest with a real-database test setup (separate test database with a guard that refuses non-`_test` names; resets between tests arrive with the first tables in Phase 1) (slice 0.3, 2026-12-21)
- [x] Husky `pre-push`: typecheck, lint, test
- [x] `docs/security.md` short version; commands recorded in `CLAUDE.md`

Done when the API boots, shares one Zod schema, a real-database test passes (and is seen to fail when broken), and a push runs the checks.

## Phase 1 - Backend domain (still no app)

Goal: the data model and its rules work and are tested before any screen exists.

- [x] **1.1** Drizzle and migrations; `bank` and `card_product` (permission status on the bank); fake sample seed, marked as sample; layered `banks` module; `GET /api/v1/banks` with cards nested; table reset between tests (2026-12-21, ADR 0004)
- [x] **1.2** `category` and `merchant` tables, sample merchants, `GET /api/v1/categories` and `GET /api/v1/merchants?category=`; first input validation (`parseOrBadRequest`) and 404 for an unknown category (2026-12-21, ADR 0004). No logos until the lawyer answers.
- [x] **1.3** `offer` and `offer_eligibility` (a specific card, all cards of the offer's bank, or one network of that bank); `source_url` and `last_verified_at` required; the expiry and bank-permission rules as pure tested functions with an injected clock (Tbilisi dates); `GET /api/v1/offers` returns the offers current today (2026-12-21, ADR 0004). Network-issued offers (no bank) are not modelled yet.
- [x] **1.4** `GET /api/v1/offers?cards=&limit=&offset=`: filtered by the card products the app sends, with the matching rule (specific card, bank-wide, network of that bank), paging with `total`, `matchedCards`, `unknownCards`, and `AppError` 400 for bad input. Filtering, ordering and paging run in SQL; measured at 2,000 and 20,000 offers (2026-12-21, ADR 0004). The server stores nothing per user.
- Standing rule for every slice: contracts for every request and response, no duplicate hand-written types.

Done when the API returns valid seed offers over HTTP, every rule has a test seen to fail when broken, and the contracts parse the responses. **Phase 1 is complete (2026-12-21).** The merchants list is not paged yet (decide when real merchant volume is known).

## Phase 2 - App skeleton on the iPhone

- [x] Expo app starts on the owner's iPhone through Expo Go (a "hello" screen; Zod from the contracts package runs on the phone). Done 2026-12-23, slice 2.1
- [x] The phone reaches the local API on the PC's network address (firewall rule for port 4000 on the local subnet only, Postgres restricted to localhost). Done 2026-12-23, slice 2.3. Plain http worked from Expo Go on the owner's iPhone
- [x] `eslint-plugin-boundaries` enforcing the FSD layers; a deliberate bad import is proven to fail the build (slice 2.2, 2026-12-23; permanent test in `apps/mobile/tests`)
- [x] Translation layer (Georgian and English; the phone language is the first-run default, and an in-app switcher on the home screen saves the owner's choice on the phone) and a check that the system font draws all 33 Georgian letters and Hermes formats Georgian dates. Done 2026-12-23, slice 2.4. The Georgian strings are unverified until a native speaker reads them; the font choice stays in Phase 4
- [x] One screen: the list of offers from the API (TanStack Query), with loading, error with retry and empty states; contract-validated; sample label, source link and last-verified date on every card. Done 2026-12-23, slice 2.5. First page only (50), no "my cards" filter yet (Phase 3). Looks are plain on purpose (Phase 4)

## Phase 3 - Personalization (on the device)

- [x] Onboarding: a welcome screen the first time the app opens, with the same one-screen card picker and a Skip button; asked once, never again. Done 2026-12-23, slice 3.3. (Banks and cards are on one screen, not two steps.)
- [x] Choices stored on the device only (card slugs in AsyncStorage, nothing else, validated on read, capped at the API limit); no account. Done 2026-12-23, slice 3.1. The picker is one screen (banks as sections, cards as ticks) at `/my-cards`
- [x] Matching is done on the server (slice 1.4, tested there); the app sends the saved card slugs and shows which card matched. The API stops logging query strings and caller addresses before the app sends cards (done 2026-12-23, `request-logger.test.ts`)
- [x] Offer list filtered by the user's cards (the saved slugs go to the API as ?cards=); each offer shows which of your cards it matched; "Change my cards" opens the picker again. Done 2026-12-23, slice 3.2
- [x] 3.3b (done 2026-12-23) All offers view: a switch on the offers screen between "My cards" and "All offers" (an offer that fits one of the user's cards is marked in the all view). Needs a small API look first: all offers, with `matchedCards` filled for the cards the caller sends
- [x] Offline behavior: ADR 0005 and its build. The offers and the banks are saved on the phone (checked by the contract schemas on every read), shown at once with "Last updated <time>" while the server is asked, expired offers removed on the phone, a copy older than 7 days ignored. Done 2026-12-23, slice 3.4

## Phase 4 - Design pass

- [x] 4.1 Direction: two prototype rounds (`docs/design/direction-prototype.html`), an Impeccable critique of the real app (24/40 baseline, 9 findings F1 to F9), and an accent round. The owner chose "A + C" (Apple-style grouped surfaces and tab bar, solid segmented control and benefit chip) with the Pomegranate accent. ADR 0006. Done 2026-12-24. Impeccable is installed for this project only (`.claude/skills/impeccable`, `apps/mobile/PRODUCT.md`)
- [x] 4.2 Fonts and icons (built 2026-12-24): Inter for English, Noto Sans Georgian for Georgian, Regular and SemiBold, chosen by language, plus Lucide icons. Georgian coverage test reads the font files. Seen in the web preview. **Still to check: the iPhone (Expo Go), including that `lucide-react-native` renders there**
- [x] 4.3 Two-tier typed theme tokens, Light / Dark / System saved on the phone and read before the first render, contrast tests that fail the build (25 pairs, both themes), and the danger colour (blood red `#C8160C` / `#FF7A6B`). Built 2026-12-24, seen in the web preview in Brave (system, light and dark, and the choice surviving a reload). Applied to the developer page only; product screens and the status bar follow in 4.6. **Still to check: the iPhone**
- [x] 4.4a Generic `shared/ui` components (`Text`, `Button`, `Surface`, `GroupedList` and `ListRow`, `SegmentedControl`, `BenefitChip`, `SampleTag`, `ErrorBanner`, `Icon`), the developer-only Design system screen (`/design-system`, redirects away when `__DEV__` is false, linked from the developer page), and lint against raw hex colours and raw `Text` / `Pressable` / `Button` / touchables outside `shared/ui`, with shrinking lists of legacy files (`LEGACY_RAW_COMPONENTS`, `LEGACY_RAW_HEX` in `eslint.config.js`; a file leaves its list when slice 4.6 migrates it). Built 2026-12-24, seen in the web preview in Brave (light, dark, English, Georgian). **Still to check: the iPhone, large system text, a screen reader, keyboard focus**
- [x] 4.4b `TabBar`, `CardArt` (grey, navy and ochre by `tierRank`, plain-text network label, no logos), `IconTile`, `TextLink` and `SelectionMark` in `shared/ui`; `ThemedOfferCard` in `entities/offer` and `CardRow` in `entities/bank` (card products are part of the bank entity). The offer card opens its source link only when it is plain https (`isSafeSourceUrl`) and picks a category icon with a fallback for unknown categories. All shown on the Design system screen. Built 2026-12-24, seen in the web preview in Brave (dark and English, light and Georgian). `ThemedOfferCard` sits beside the old `OfferCard` on purpose: 4.6 swaps it in, deletes the old card and removes its legacy-list entries. **Still to check: the iPhone, large system text, a screen reader**
- [x] Optimization pass (2026-12-24), measured on the iOS export (Hermes bytecode): **6.42 MB to 3.82 MB** after importing each Lucide icon from its own file (the package root pulled in all about 1,600 icons). A lint rule keeps it that way. Remaining bundle (source size, before minifying): react-native 28%, expo-router 23%, zod 17%, react-native-svg 5%, TanStack Query 4%, our code 3%. Fonts are 815 KB of assets, 686 KB of it Inter. API on localhost: 4 to 28 ms, payloads of a few KB, not compressed. Not measured: startup time and scrolling on a real iPhone
- [x] 4.5 Motion (120 to 220 ms, opacity and transform only) and Reduce Motion. Built with React Native `Animated`, no new dependency. Press fade and shrink, sliding segmented control, card-pick pulse, the card fan on matched cards, banner entrance. Seen only on the Design system screen until 4.6; iPhone check open.
- [x] 4.6a Offers screen on the design system: `OfferCard` (renamed from `ThemedOfferCard`, old card deleted), `Screen`, `SegmentedControl` for "My cards / All offers", `ErrorBanner` with retry, themed header, page background and status bar for every screen (`ThemedStack` in `app/_layout.tsx`), card pictures on matched cards (`matchedCardInfo`). Shared components use `aria-selected` / `aria-disabled` because react-native-web ignores `accessibilityState` (web only; iPhone was fine). Offers screen and offer card left both legacy lists. Seen in the web preview in Brave with the sample data (dark theme at load, switching My cards / All offers, matched cards). **Still to check: the iPhone, live light/dark switch on web, large system text, Georgian view of this screen, a screenshot (the Brave window would not paint, so this was checked from the page's text and computed colours)**
- [x] 4.6b Navigation and the other screens. Three tabs (Offers, My cards, Settings) through expo-router `Tabs` (`expo-router/js-tabs`) in `app/(tabs)/`, drawn by our `TabBar` (critique F3, F4); Offers is the home screen and the developer proof page is gone (its API check moved into Settings, development builds only). New `Settings` page with language and appearance (Automatic / Light / Dark) segmented controls (`features/change-theme`); the card picker uses `CardRow` in grouped lists per bank; the welcome screen has an intro (F9). `pages/home` became `pages/settings`. Both legacy lint lists now hold only `pages/glyphs` (components) and nothing (hex). New Georgian strings are unverified by a native speaker. Seen in the web preview in Brave: first run goes to Welcome, picking a card and Continue lands on Offers, the three tabs switch and keep their state, Settings switches language and dark mode. **Still to check: the iPhone (tab bar over the home indicator, header, swipe back on Welcome), large system text, a screenshot (the Brave window would not paint)**
- [x] 4.6c Finish 4.6. F8 fixed at its source (the label counted cards, now it counts offers, `data.total`; the unused `countKnownCards` and its test were removed). `app.json` splash and Android adaptive icon background use the app's page colours (light `#F2F2F4`, dark `#0A0A0B`) instead of the Expo template blue; the icon and splash pictures are still the Expo template. The glyphs route redirects away in release builds, like the Design system route. `pages/glyphs` stays on `LEGACY_RAW_COMPONENTS` on purpose (it must draw each font by name whatever the app language); the hex list is empty. Georgian text on Offers, My cards, Settings and Welcome showed no horizontal overflow and no tap target under 44 pt in the Brave preview at 311 and 356 px wide (the window would not go narrower), except the long native header title on Welcome, which is cut with an ellipsis at 311 px. F7 (shop search) goes to Phase 5. **Not done, still open: the critique re-run against 24/40 (it needs screenshots, and the Brave window would not paint; run it when screenshots exist, ideally from the iPhone), large system text, and all iPhone checks.**

## Phase 5 - Offer experience

- [x] 5.1 Offer detail: conditions, dates, cap, minimum spend, where (in store or online), your matching cards, source link, last-verified date. New `GET /api/v1/offers/:slug` (same permission and date rules as the list, one 404 for expired, unknown and unpermitted, slug checked before the database, `?cards=` fills `matchedCards`), `OfferDetail` and `/offer/[slug]` in the app (opens at once with the copy from the list, then asks the server; "no longer available" and error states). The top of each offer card opens it. Seen in a headless Chromium with screenshots (English, Georgian, light, dark, error state). **Still to check: the iPhone, large system text, a native speaker for the new Georgian text, the Georgian date months (this browser shows English months; the iPhone engine did show Georgian ones in slice 2.4)**. Not covered: opening an offer cold while offline (no saved copy of single offers yet; it shows the error with retry)
- [x] 5.1 Expiry handling: "Ends today", "Ends tomorrow" and "N days left" (7 days or fewer, `ENDING_SOON_DAYS`) on the card and the detail screen; expired stays hidden on the server and again on the phone, including on the detail screen; an unknown end date is said out loud and never gets an ending-soon note
- [x] 5.2 Search and categories. API: `GET /api/v1/offers` takes `q` (trimmed, 1 to 60 characters; matches offer title, merchant name and category name in Georgian and English, any letter case) and `category` (a slug). Plain `ILIKE` with `%`, `_` and `\` escaped and the text bound as a parameter; `exists` subqueries so the list and the total use the same rules; expired and unpermitted offers stay hidden. App: search field (300 ms after typing stops) and category chips on the Offers tab (`SearchField` and `FilterChip` in `shared/ui`, `entities/category`, `useOfferSearch`). A search keeps no saved copy (it would overwrite the saved full list, ADR 0005), so it needs the server and shows an error with retry offline. Empty state with a way to clear. Seen in a headless Chromium (English, Georgian, dark, error). **Not checked: the iPhone (keyboard, focus ring, chip scrolling), large system text, a native speaker for the new Georgian strings, speed with thousands of offers (`ILIKE '%x%'` reads every row; a trigram index would need an extension and an ADR), paging of search results (first page of 50 only), and real Georgian merchant names.**
- [x] 5.3 Save offers on the device. A bookmark on every offer card and in the detail header; a fourth tab, Saved, listing them soonest ending first. Each saved offer is a COPY of the public offer plus the time it was saved (key `fasdakleba.saved-offers`, version 1, capped at 100), checked by the offer contract on read; `matchedCards` is not stored because it depends on the cards chosen at that moment. Ended offers are not listed and are pruned when the list loads. Opening a saved offer while online refreshes its stored copy; if the server says it is gone, the detail screen says so and the header bookmark still removes it. The Saved tab works with no connection (also fixes the 5.1 gap for saved offers). New `entities/saved-offers` (the cards get `saved` and `onToggleSave` props from the screens, so no entity imports another). Seen in a headless Chromium: save two, Saved tab, reload keeps them, unsave from the detail screen, API down, empty state, Georgian dark. **Not checked: the iPhone (bookmark position and tap size on a small screen, tab bar with four tabs, large system text), a native speaker for the new Georgian strings, the "list full" note on screen (covered only by the logic test), and a failed write (rollback is the same code as My cards).** The saved list has no "no longer available" marker; that is only found by opening the offer.
- [x] 5.4 Reminder before a saved offer ends (ADR 0007). A local notification scheduled on the phone at 09:00 Tbilisi time the day before the last day (or 09:00 on the last day if that has passed; none for an unknown end date), "Ends tomorrow: <offer>" with the bank and shop, tap opens the offer. Our own question appears on the first save of an offer that would get a reminder (a new `Dialog` in `shared/ui`); only "Yes" shows the iPhone prompt; Settings has a Reminders On/Off row and a link to the iPhone Settings when blocked; a developer-only "Send a test reminder in 5 seconds" link. New package `expo-notifications` (local only, no push token). A pure plan keeps the phone's schedule equal to the saved list at app start and after each change (60 soonest at most). Logic proved with break-it checks and a browser stand-in; **not checked: delivery, the permission prompt, a tap on a notification and behaviour with the phone off, all of which need the iPhone (Expo Go; the docs say local notifications remain available in Expo Go but give no iOS-specific statement), the 64-pending limit (recalled, not read in the docs), Android channel, large system text, and a native speaker for the new Georgian strings**
- [ ] Empty states and error states with real wording
- [ ] End-to-end tests for the main journeys (tool chosen with the owner)

## Phase 6 - Data tooling (gated by bank replies)

- [ ] Local import and admin scripts for offers; how an admin is protected gets its own ADR
- [ ] Source records with permission status; importers refuse to run without it
- [ ] An importer for each source that granted permission, one slice per source
- [ ] Freshness check: flag offers not re-verified recently
- [ ] Bank logos only where permission covers them

## Phase 7 - Production (deploy slices, modeled on FlowDesc Phase 9)

Nothing here starts before the owner says so. Hosting is chosen at 7.3 by comparing options on the providers' own pages that day. Candidates: Render + Neon (what FlowDesc used), Supabase as the Postgres host, others. The code stays portable (plain Postgres) so the choice can change.

- [ ] 7.1 Make the server production-ready: trust proxy, rate limiting (per client, with a test), HTTPS only (no plain http in production, and the app refuses an http API address in release builds), migrations at start under a lock (if the host has no pre-deploy command), clean shutdown, a health route that does not touch the database
- [ ] 7.1b Measured follow-ups from the 2026-12-24 optimization pass, to decide with real data: gzip the API responses (a 4-offer response of 3.5 KB gzips to 0.9 KB; decide with real volume and the host, which may compress already); subset Inter to Latin (about 686 KB of fonts, saving not measured); `zod/mini` in the shared contracts (zod is 17% of the bundle source, but it touches the API too)
- [ ] 7.2 CI with GitHub Actions: typecheck, lint, API tests against a Postgres service, a build check
- [ ] 7.3 First deploy: host chosen, settings recorded in a file in the repo, a smoke test; owner creates accounts and pastes secrets into the host's dashboard (never in chat)
- [ ] 7.4 Security pass (including `pnpm audit` and a re-check that logs hold no query strings or addresses), uptime check, backups if the data cannot be rebuilt from scripts
- [ ] 7.5 App release preparation: privacy policy (Georgian and English), company and Apple Developer Program as an organization, TestFlight, store listing (English text; Georgian is not an App Store Connect metadata language per the research), monetization decision (nothing paid and no ads at launch unless clearly labeled)

## Ideas, not scheduled

A parking lot, so ideas are written down without being promised. At the start of each phase, look here and pull in what fits. Anything that needs a server write or per-user data gets an ADR first. Added 2026-12-24 from a recommendation list; none of these has been validated with users.

- Best offer across my cards for a shop: search "pharmacy" and see which of my cards gives the most (fits Phase 5 beside search)
- Sort and filter by bank, ending soon, biggest benefit (fits Phase 5)
- Share an offer: the phone's share sheet sends the shop, benefit and source link
- An "About the data" screen: where offers come from, how often they are re-checked, what "last verified" means (also useful when asking the banks for permission)
- "Report a wrong offer": needs a server write route, which breaks the read-only rule, so it needs its own ADR (admin protection, spam). The safe first version is an email link
- Push notifications from a server ("new offer for your card"): needs a device token per user, so it conflicts with "the server stores no per-user data". Needs an ADR; the local reminder in Phase 5 does not (Owner, 2026-12-26: keep in mind, not now.)
- Near me (location): needs location permission and shop coordinates we do not have; wait for real data
- iOS widget for "ending soon": after the app is on TestFlight
- Premium plan: see "Money" below

### Money (recommendation, owner decides)

Recommended: **free at launch, no premium plan, no ads.** Reasons, all from `reports/Georgian bank offers app feasibility.md`: no source shows a payer; the market is small; the report found no Georgian price for ads, affiliate deals or sponsored placement, and treats consumer subscriptions as less plausible than placements or per-lead fees (untested); Google Play cannot take payments from a Georgian account (not checked for Apple in-app purchases from Georgia). The thing to test next is whether banks or merchants would pay for placement or leads. If anything is ever paid for, it is labeled "sponsored" (CLAUDE.md, Georgian advertising law). Revisit after real use: candidates for a paid tier would be features that cost the user nothing to lose (reminders, widgets), never the offers themselves. Owner decision: not yet recorded.

## Later (not planned)

Android, website, Visa and Mastercard network offers as a separate source, optional accounts, ads or sponsored placements, other banks (Credo first, then the rest), Docker as its own slice if wanted.

## Banks in the first version

TBC, Bank of Georgia, Liberty, and Credo if it has enough merchant offers (its public page showed mostly product promotions). Other banks come later.
