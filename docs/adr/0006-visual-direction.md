# 0006 - Visual direction

Status: Accepted - 2026-12-24 (owner chose "A + C" with the Pomegranate accent after two prototype rounds and an Impeccable critique)

## Context

Phases 0 to 3 built the app with deliberately plain screens. Phase 4 gives it a look. The rules that already exist (CLAUDE.md, ADR 0003, PRODUCT.md) and must hold:

- Two token tiers (primitives, semantic), semantic only in components, dark mode redefines the semantic tier only.
- Georgian and English are equal. The fonts must draw all 33 Georgian letters, verified.
- Contrast is measured: text 4.5:1, borders, icons and focus 3:1, in both themes.
- No bank logos or card images until the banks answer in writing (ADR 0003). The design must work without them.
- The look must not read as a generic AI-made app.

How the decision was made (the same way as FlowDesc ADR 0013: compare in a throwaway prototype, then choose):

- **Round 1** (three directions: Paper, Signal, Market) was rejected by the owner as generic and heavy: everything bold, a red sample label on every card, and three colour swaps of one layout.
- **Round 2** used one shared layout and three clear references: A "Clean" (Apple-style grouped lists), B "Quiet" (Harvey-style ivory, serif, hairlines) and C "Flow" (FlowDesc-style grey, bordered cards, solid segmented control). The owner chose A with parts of C.
- **Impeccable critique of the real app** (design review only, 24/40, 3 P1 and 6 P2 findings, saved in `apps/mobile/.impeccable/critique/`) gave the baseline that Phase 4 must improve. Impeccable's advice is input, not authority.
- **Accent round:** three accents were tried in the prototype (Pomegranate, Terracotta, Cobalt). The owner chose Pomegranate.

The prototype is `docs/design/direction-prototype.html`. It is an HTML approximation on a PC, not the iPhone.

## Decision

1. **Structure (from A, Apple-style).** A neutral grey page with white grouped surfaces, a large bold title, a bottom tab bar with two sections (Offers, My cards), and iOS-style grouped lists for choosing cards. **Offers is the first screen.** The developer proof page (Zod true/true, server time, Georgian glyph check) moves off the home route to a hidden screen.
2. **Surface details (from C).** A solid segmented control for "My cards / All offers", a tinted chip for the benefit ("5% cashback") at the top of each offer, bordered cards with a 14 pt radius.
3. **Offer card anatomy.** Sample tag (quiet, not red), a merchant icon tile and the benefit chip, the title, one "bank - shop" line, a "For your card" line with a small card picture, then a footer: until date, last verified date, Source link. Freshness stays visible, as before.
4. **Accent: Pomegranate.** One accent, used for selection, the active segment and tab, links and the benefit chip. It is rare on purpose (action and state, not decoration). The pomegranate is a Georgian symbol of abundance, which fits "benefit".
5. **Neutrals** are plain grey with no tint, so the accent carries the identity.
6. **Pictures.** Card and merchant pictures are placeholders we draw: flat generic card art by tier (Basic grey, Premium ink navy, Gold ochre, independent of the accent) and a category icon tile. If a bank allows its images, they replace the placeholders. If not, the placeholders stay as the permanent design.
7. **Font (decided in slice 4.2, 2026-12-24):** two families, chosen by the app language. English uses **Inter** (the FlowDesc font). Georgian uses **Noto Sans Georgian**, because Inter has none of the 33 Georgian letters; Noto also carries Latin letters for names such as "TBC" inside a Georgian sentence. Two weights each: Regular 400 and SemiBold 600, one family for titles and body, no display serif. Both are OFL 1.1 (via `@expo-google-fonts`). The four files add about 810 KB to the app (Inter is 342 KB per weight, Noto 63 KB). Fonts load before the first screen, behind the splash. Georgian coverage is checked by `apps/mobile/tests/fonts.test.ts`, which reads the font files and checks every character of every translation.
8. **Dark mode from the start**, designed on its own (accent lightens, surfaces step up in lightness), not inverted.

### Values (calculated in the prototype, not measured on a device)

| Role                          | Light   | Dark    |
| ----------------------------- | ------- | ------- |
| page                          | #F2F2F4 | #0A0A0B |
| surface                       | #FFFFFF | #1A1A1D |
| bar                           | #F9F9FB | #111113 |
| fill (segment track)          | #E4E4E8 | #26262A |
| text                          | #111113 | #F5F5F7 |
| text muted                    | #5B5B63 | #A1A1AA |
| border (hairline)             | #E6E6EA | #2C2C31 |
| border strong (radio edge)    | #85858F | #77777F |
| accent                        | #A61E3C | #F0788F |
| accent soft (chip background) | #FBE9ED | #3A141D |
| text on accent                | #FFFFFF | #3A0A14 |
| link / accent text            | #A61E3C | #F59BAD |

| Pair                       | Light | Dark               |
| -------------------------- | ----- | ------------------ |
| accent on page             | 6.5:1 | 7.3:1 (on #0A0A0B) |
| accent on surface or white | 7.3:1 | 6.4:1              |
| accent text on accent soft | 6.3:1 | 6.0:1              |
| link on surface            | 7.3:1 | 8.4:1              |
| text on accent             | 7.3:1 | 6.3:1              |

All are above 4.5:1. The other pairs (muted text, sample tag, tab bar, segmented control) were also calculated in the prototype with no failure shown. These numbers are now enforced by `apps/mobile/tests/theme.test.ts` (slice 4.3): 25 named pairs in both themes, run by `pnpm test` and the pre-push hook. A second test fails when a colour token is in no pair and is not listed as decorative.

### Tokens (slice 4.3)

Code: `apps/mobile/src/shared/ui/theme/`. `primitives.ts` holds raw hex values and is read only by `themes.ts`. `themes.ts` holds the meaning tier (`color.bg.surface`, `color.text.muted`, ...) as `lightTheme` and `darkTheme`, both of one `Theme` type. `tokens.ts` holds spacing, radius, tap target and the type scale, shared by both themes. Colours are plain `#RRGGBB` because the contrast maths needs exact values and React Native's support for `oklch()` was not verified. The user's choice (System, Light or Dark, default System) is saved on the phone and read behind the splash screen before the first render.

### Components and rules (slice 4.4a)

Generic components live in `apps/mobile/src/shared/ui/` and use only theme tokens: `Text` (font by language, colour by tone, size from the type scale), `Button`, `Surface`, `GroupedList` with `ListRow`, `SegmentedControl`, `BenefitChip`, `SampleTag`, `ErrorBanner` (icon plus text, optional retry) and `Icon`. Interactive parts are at least 44 pt, carry accessibility roles and selected states, and use a 120 ms press fade and shrink (slice 4.5). Domain pieces belong in `entities`, not `shared/ui`: `ThemedOfferCard` (`entities/offer`) and `CardRow` (`entities/bank`), built in 4.4b with the `TabBar`, `CardArt`, `IconTile`, `TextLink` and `SelectionMark`. Card pictures follow `tierRank` (1 grey, 2 navy, 3 and above ochre) and carry a plain-text network label, never a logo. The Design system screen (`/design-system`) shows every component in both themes and both languages and is developer-only. Lint rules keep screens on these components; files that predate them sit on two shrinking lists until slice 4.6.

## Consequences and known limits

- **Accent near error red.** Pomegranate is close to the usual error colour. Errors and warnings must therefore never rely on colour alone (icon plus text), and slice 4.3 chooses a danger colour that is clearly different in hue and lightness from the accent and checks it. This was not designed yet. **Decided in 4.3 (2026-12-24): the error colour is a warmer, brighter blood red, `#C8160C` in light and `#FF7A6B` in dark** (hue about 3 to 6 degrees against the accent's 347, and brighter). It is only moderately different from the accent, so icon plus text stays mandatory. A vivid red was dropped because it failed 4.5:1 on a soft red background (4.4), and a deep red and an oxblood were passed over as closer to Pomegranate. The lowest margin is the error banner text in light, 5.1:1.
- **The sample tag stays amber** (#92400E on #FEF3C7; dark #FCD34D on #3A2F0B) so it does not read as an error or as an accent.
- **Platform rules.** Impeccable's iOS rules prefer system components and San Francisco. San Francisco has no Georgian that I could verify, so the Georgian-capable font must carry body text. This is checked in 4.2, not assumed.
- **Icons (4.2).** Lucide through `lucide-react-native` and `react-native-svg` (the version Expo SDK 58 lists), with a curated list in `shared/ui/icons.ts`. Seen rendering in the web preview in Brave. **Not yet checked in Expo Go on the iPhone.**
- **Navigation change.** The tab bar and the new first screen change the route structure. It is built in slice 4.6, with the contract and tests updated.
- **Search by shop** (the quick check in front of a till) is not part of Phase 4. It is the "Search and categories" item in Phase 5, and the offers screen leaves room for a search field.
- **Not checked:** the iPhone itself, Georgian text overflow on narrow screens, large system text, a screen reader, motion, and the English view of the other accents.
- **If the owner changes the accent later,** it is an edit of the token values and a re-run of the contrast check, never a component change.

## Open questions

- Fonts and icons on the iPhone (Expo Go): not checked yet, only the web preview was seen. San Francisco's Georgian coverage is still unverified; it does not matter now because the app bundles its own fonts.
- Dark mode on the real screens, the system status bar and the root background: not applied yet, because the product screens still use unthemed colours (slice 4.6). The theme exists, is saved on the phone and is shown on the developer page only.
- Whether to use real bank images if a bank allows them (ADR 0003).

## Motion (slice 4.5)

Thesis: cards behave like cards in a wallet. Choosing one lifts it, and a card that fits an offer fans out from the first. Everything else is quiet feedback.

- **Focal moment:** the card-pick pulse on the select mark (grows to 1.1 in 120 ms, settles in 160 ms; a deselect dips to 0.94) and the fan of matched cards on an offer (each card starts over the first, tilted 8 degrees per step, spreads in 220 ms, 40 ms apart, at most 3 waits).
- **Feedback:** press fade to 0.85 and shrink to 0.98 in 120 ms (full-width rows do not shrink). The segmented control block slides in 160 ms. Banners fade in and rise 6 pt in 220 ms.
- **Rules kept:** 120 to 220 ms, one easing (0.16, 1, 0.3, 1), no bounce, opacity and transform only, native driver, nothing loops. Under Reduce Motion nothing moves; the press fade and the colour state changes stay.
- **Deviation from Impeccable:** its playbook allows 500 to 800 ms for a focal entrance. The project rule caps at 220 ms, so the focal moment is two short beats, not one long one. No rule was changed.
- **Not checked:** the iPhone (feel, frame rate), the real screens (they use the old components until 4.6), a screen reader with Reduce Motion.
