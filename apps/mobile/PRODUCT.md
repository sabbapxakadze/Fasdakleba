# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

People in Georgia who hold bank cards from one or more Georgian banks (TBC, Bank of Georgia and Liberty are the first targets; Credo is possible). They use the app in two moments, equally: a quick check near a shop or restaurant ("which of my cards gives a discount here?") and slower browsing at home to plan spending. Language is Georgian or English, chosen in the app, defaulting to the phone language.

## Product Purpose

A free mobile app that shows bank card promotions, discounts and cashback from several Georgian banks in one place. The user picks their banks and card types (for example Premium or Basic) and sees only the offers that apply to them. Success is that a user finds a relevant offer for the card in their pocket faster than by opening each bank's own app.

## Positioning

One neutral place for all banks, personalised by the cards the user actually holds. The choice of cards is stored only on the phone: no account, no personal data on the server. The app does not take card numbers, ever.

## Operating Context

iOS first (the owner tests on an iPhone through Expo Go). A website and an Android app may follow, served by the same read-only backend, so nothing may be iOS-only in the data. Offers come from the backend; the app keeps a saved copy so it still shows offers with a "last updated" time when offline (ADR 0005).

## Capabilities and Constraints

- Offers screen with two views: only the user's cards, or all offers with the matching ones marked.
- My cards screen: choose banks and card types, saved on the phone.
- First-run welcome screen, in-app language switcher, offline saved copy.
- Every offer shows its source link and last-verified date. An expired offer is never shown as current. Anything paid for must be labelled "sponsored".
- Georgian text must render correctly in the chosen fonts (Georgian glyph coverage is verified, not assumed). Dates and numbers are formatted per language.
- Undecided: the final app name (working title "Fasdakleba"), the visual identity, the font and icon set, whether the real app uses a bottom tab bar.
- Undecided and waiting on outside answers: permission from TBC, Bank of Georgia and Liberty to use their offers and logos (ADR 0003).

## Brand Commitments

No bank logos, card images or bank brand assets may be used until the banks answer in writing; placeholders must work as the permanent fallback. The look must not read as a generic AI-made app (purple gradients, one font everywhere, identical rounded cards, emoji icons, stock copy). The Georgian wording is the owner's own and is not yet checked by a native speaker.

## Evidence on Hand

Only obviously fake sample data (merchants such as "Test Merchant", banks such as "Sample Bank 1", marked as sample in the UI). There are no real offers, no real logos and no user research yet. Do not invent offers, merchants, ratings or testimonials. The owner has a static HTML prototype of the screens in `docs/design/direction-prototype.html`.

## Product Principles

- Trust over polish: freshness (source, last verified, "last updated") is always visible and never hidden for looks.
- The user's cards stay on the user's phone.
- Quick to scan: the benefit and the shop are found first, details second.
- Honest about what is not known: unknown end dates, offline copies and sample data are labelled plainly.
- Georgian and English are equal; nothing is designed only around English text length or Latin glyphs.

## Accessibility & Inclusion

Project standard: text contrast 4.5:1, UI borders, icons and focus 3:1, in both light and dark themes; tap targets at least 44x44 pt; text scales with the system size; Reduce Motion is honoured; no hover-only behaviour. No further needs were stated.
