# Apple App Store and Google Play requirements for a Georgia-based bank-offers information app (research as of 2026-12-21)

Method note: pages were read through a fetch tool that summarizes pages, so quotes are as returned by that tool, not read by me in a browser. The Apple guidelines page was last updated October 16, 2026 per the page itself. Section 5.2 (trademarks) was not readable (see Gaps).

## 1. Apple App Review Guidelines relevant to a finance info app

### Takeaway
No Apple guideline names "bank offers/cashback info apps" directly. The closest rules are 5.1.1(ix) (regulated fields should be submitted by a legal entity, not an individual) and 3.2.1(viii) (apps that perform trading/investing/money management need licensing). Whether an offers-only app counts as "providing services" in banking is Apple's call and is not defined in the text I saw. Safest path: enroll as an organization.

### Cited Findings
- 5.1.1(ix): "Apps that provide services in highly regulated fields (such as banking and financial services, healthcare, gambling, legal cannabis use, air travel and crypto exchanges) or that require sensitive user information should be submitted by a legal entity that provides the services, and not by an individual developer." — [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 3.2.1(viii): "Apps used for financial trading, investing, or money management should be submitted by the financial institution performing such services and must have necessary licensing and permissions in the locations where you make them available." — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 3.2.2(viii) (unacceptable): binary options not permitted; CFD/derivatives apps must be properly licensed. 3.2.2(ix) (unacceptable): personal loan apps must disclose all loan terms incl. max APR and due date, max APR 36%, no repayment in full in 60 days or less. These do not apply to an app that does not lend or facilitate loans. — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 3.2.1(ix) does not exist in the visible text; the loan rule is in 3.2.2(ix). (The brief's "3.2.1 (viii) loan/finance apps" is only partly right: loans are 3.2.2(ix).) — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 3.1.5(iv): ICO/crypto futures/securities trading apps must come from established banks, securities firms, FCMs or approved financial institutions. Not relevant unless crypto offers are featured as a product. — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 4.1(c): "You cannot use another developer's icon, brand, or product name in your app's icon or name, without approval from the developer." — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 4.1(b): "Submitting apps which impersonate other apps or services is considered a violation of the Developer Code of Conduct..." — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.2.1: "Don't use protected third-party material such as trademarks, copyrighted works, or patented ideas in your app without permission, and don't include misleading, false, or copycat representations, names, or metadata in your app bundle or developer name." (Applies to bank names/logos; 5.2.1 and 4.1(c) are the relevant hooks. I found no Apple text with a specific exemption for nominative use of bank names.) — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 2.3.7: do not pack metadata with trademarked terms or popular app names; app names limited to 30 characters. — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 2.3: metadata incl. privacy information, description, screenshots must "accurately reflect the app's core experience". — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 4.2: "Your app should include features, content, and UI that elevate it beyond a repackaged website." 4.2.2: "Other than catalogs, apps shouldn't primarily be marketing materials, advertisements, web clippings, content aggregators, or a collection of links." (Risk for an offers-listing app; personalization by selected banks/tiers is the "app-like" differentiator.) — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 4.3(b): "Don't submit apps that are indistinguishable from what's already widely available." — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 3.2.2(iii): "...apps that are designed predominantly for the display of ads" are unacceptable (possible concern if bank offers are paid placements). — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 3.2.2(v): "Arbitrarily restricting who may use the app, such as by location or carrier." — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 2.5.18 Advertising: ads limited to main binary, appropriate for age rating, interstitials must be clearly marked with close buttons, apps with ads must let users report inappropriate ads. — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.1.1(i): "All apps must include a link to their privacy policy in the App Store Connect metadata field and within the app in an easily accessible manner." — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.1.1(ii): apps that collect user or usage data must secure consent. — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.1.1(v): "If your app doesn't include significant account-based features, let people use it without a login. If your app supports account creation, you must also offer account deletion within the app." (Storing selected banks/tiers locally with no account avoids this.) — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.1.2(i): disclose and get permission before sharing personal data with third parties incl. third-party AI; ATT permission needed for tracking; app may not require enabling push notifications/location/tracking to use the app. — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.1.2(iii): do not surreptitiously build a user profile from collected data. (Relevant to personalization: bank/card-tier choices are user-supplied, but keep disclosure clear.) — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 1.6: appropriate security measures for user information. — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 1.2 user-generated content: apps enabling users to post content need a filtering method, a report mechanism with timely responses, ability to block abusive users, and published contact info. Only relevant if the app adds reviews/comments/user-submitted offers. — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.6.2 Developer Identity: information provided to Apple and customers must be "truthful, relevant, and up-to-date". — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 3.1.1: unlocking features must use in-app purchase (only relevant if a paid tier is added later). — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Affiliate/referral link rules: none found in the readable text of the guidelines. Closest: 5.6.3 Discovery Fraud (manipulating "referrals to your app" - this is about referrals to the app, not outbound affiliate links) and 3.2.2(iii) (ad click-through manipulation). — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)

### Inferences
- Because the app moves no money and takes no logins, 3.2.1(viii) and 3.2.2(ix) very likely do not apply. 5.1.1(ix) is the main risk: a reviewer could treat "bank promotions" as banking-adjacent. Submitting as a registered company (not as an individual) removes the explicit trigger.
- Showing bank names/logos without permission is the likelier rejection cause (5.2.1, 4.1(c)); prepare written permission or use plain-text names, and add a disclaimer of non-affiliation. This is my reading, not an Apple statement.
- Clear sourcing/dates of offers support 2.3 (accurate metadata) and 5.6.4 quality expectations.
- Review notes in App Store Connect explaining "information only, no payments, no banking logins, not affiliated with banks" are sensible (my suggestion).

### Gaps
- Section 5.2 beyond 5.2.5 and the middle of the guidelines were not fully readable through the fetch tool, so I cannot confirm there is no explicit bank/brand-logo clause.
- I did not find an official Apple statement on whether "offers-only" finance apps get extra review. See section 4.
- Apple's "App Privacy" (nutrition label) page and account-deletion support page were not fetched; only the guideline text (5.1.1(i), (v)) was verified.

## 2. Apple Developer Program: enrollment, fee, D-U-N-S, Georgia

### Takeaway
Fee is USD 99 per year (verified on two official pages). Organizations need a D-U-N-S number and a legal entity; individuals do not. I could not verify from official pages whether Georgia is on a supported-enrollment list, because Apple publishes no such list on pages I could read; Georgia is a supported App Store storefront.

### Cited Findings
- Fee: USD 99 per membership year; prices vary by region and are shown in local currency at enrollment; fee waivers exist for nonprofits, accredited educational institutions, and government entities. — [Apple enroll page](https://developer.apple.com/programs/enroll/); also [Apple Developer Program page](https://developer.apple.com/programs/) and [Program enrollment help](https://developer.apple.com/help/account/membership/program-enrollment/)
- Individuals: Apple Account with two-factor authentication, age of majority, legal name (becomes App Store seller name), no alias or company name; if paying by card, use your own card. — [Enroll](https://developer.apple.com/programs/enroll/); [Enrollment help](https://developer.apple.com/help/account/membership/program-enrollment/)
- Organizations: must be a legal entity (DBAs, fictitious names, trade names, branches not accepted), D-U-N-S number required (nine digits from Dun & Bradstreet; free in most jurisdictions; not required for government entities), legal binding authority, work email on the organization's domain, public functional website tied to the domain (social pages/minimal sites rejected). Notarized business documents and a reference may be requested. — [Enroll](https://developer.apple.com/programs/enroll/); [Enrollment help](https://developer.apple.com/help/account/membership/program-enrollment/)
- Seller name: organization name becomes the App Store seller name (individual: personal legal name). — [Enroll](https://developer.apple.com/programs/enroll/)
- Regions: "Enrollment may not be supported in certain regions, for example due to sanctions or other restrictions." India is enrolled only via the Apple Developer app. No country list on these pages; Georgia not mentioned. — [Enrollment support](https://developer.apple.com/support/enrollment/); [Enrollment help](https://developer.apple.com/help/account/membership/program-enrollment/)
- Storefronts: App Store available in 175 regions; Apple's localization table lists Georgia (GEO) with default language English (U.K.). — [Programs page](https://developer.apple.com/programs/); [App Store localizations](https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations/)
- Georgia appears in "Rest of World" (USD, WW) in financial report regions (from search snippet, page not opened by me). — [Financial Report regions](https://developer.apple.com/help/app-store-connect/reference/financial-report-regions-and-currencies/)
- Payouts: Paid Apps Agreement must be signed and tax forms submitted before banking info is processed; one bank only; Apple says if you cannot find your bank in App Store Connect, Apple may be unable to pay that bank; payment within 45 days of fiscal month end; minimum payment thresholds vary by bank country. (From search summary of [Enter banking information](https://developer.apple.com/help/app-store-connect/manage-banking-information/enter-banking-information/); I did not open the page.) 
- Apple Developer Enterprise Program is USD 299/yr (internal distribution only, not relevant). — [Programs page](https://developer.apple.com/programs/)

### Inferences
- A free app with no in-app purchase does not need a Paid Apps Agreement, banking, or tax forms, so Georgia payout support is irrelevant for the offers app unless a paid tier or IAP/subscription is added later (my inference from Apple's flow).
- Georgia-based developers do exist on the App Store in practice, but I did not verify this from an official source.

### Gaps
- Not verified: that Georgia residents/entities can complete Apple Developer Program enrollment (no official country list found; the live enrollment flow or Apple Developer Support would confirm).
- Not verified: whether Georgia is a supported bank territory for Apple payouts or which tax forms (e.g. W-8BEN/W-8BEN-E) apply to Georgian entities; the official bank-country list is only visible inside App Store Connect.
- Not verified: Georgian D-U-N-S availability/timing for Georgian companies.
- Apple's own page for the tax forms was not fetched.

## 3. Google Play: policy, accounts, fees, testing, Georgia

### Takeaway
Georgia is a supported country for developer registration/distribution but is marked as NOT supporting merchant (paid) accounts, so paid apps/IAP via Google Play are not possible from a Georgian developer account (a free app is fine). Google's policy says developers of "financial products and services" must register as an organization; the Financial Features declaration is mandatory for every app (an offers-only app declares "My app doesn't provide any financial features", or possibly "Rewards, points... and other incentives" - unclear, see Gaps). New personal accounts must run a 12-tester, 14-day closed test before production.

### Cited Findings
- Georgia: developer registration supported (check mark); merchant registration not supported (cross mark, "Location does not support merchants"). — [Google Play supported locations](https://support.google.com/googleplay/android-developer/answer/9306917)
- Registration fee: one-time USD 25; prepaid cards not accepted; identity verification required (government ID and credit card in legal name may be requested); fee not refunded if info invalid. — [Play Console registration](https://support.google.com/googleplay/android-developer/answer/6112435)
- Account types: personal (individual use) and organization (commercial/professional). Organization accounts require a D-U-N-S number: "To create a developer account for an organization, you must provide a D-U-N-S number." — [Account types](https://support.google.com/googleplay/android-developer/answer/13634885)
- Apps that must use an organization account include "Financial products and services, including banking, loans, stock trading", investment funds, crypto wallets/exchanges (also health, VpnService, government). — [Account types](https://support.google.com/googleplay/android-developer/answer/13634885); the Play Console requirements page restates "Register as an organization if developing for financial" services ([Requirements](https://support.google.com/googleplay/android-developer/answer/10788890))
- Closed testing for personal accounts created after November 13, 2023: "a minimum of 12 testers who have been opted in continuously for at least 14 days"; then apply for production access; review "usually takes seven days or less". Personal accounts must also verify access to an Android device via the Play Console mobile app. — [Testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465); [Registration](https://support.google.com/googleplay/android-developer/answer/6112435)
- Financial Services policy: "We don't allow apps that expose users to deceptive or harmful financial products and services." Financial products/services = "the management or investment of money and cryptocurrencies, including personalized advice." Apps that contain or promote financial products must follow local rules in every targeted country, incl. required disclosures. (Wording as paraphrased/quoted by fetch tool, not the full page.) — [Financial Services policy](https://support.google.com/googleplay/android-developer/answer/9876821)
- Personal loan rules (not applicable unless loan products are offered): Finance category, disclose repayment period/APR/cost example/privacy policy, licensing proof; no repayment in 60 days or less. — [Financial Services policy](https://support.google.com/googleplay/android-developer/answer/9876821)
- Financial features declaration: required for every developer with a published app (incl. closed/open/production tracks). If no financial features: declare "My app doesn't provide any financial features." Option list includes "Rewards, points, frequent flier miles, and other incentives" under purchase agreements. — [Declaration help](https://support.google.com/googleplay/android-developer/answer/13849271)
- Data safety form: required for all apps published, incl. closed/open/production tracks (not internal-only); a privacy policy link is required even if no data is collected; the form asks whether users can request data deletion (no account-deletion mandate in that article). — [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
- App content / ads: apps must declare if they contain ads; the "Contains ads" label does not cover other commercial content such as offers. — [App content help](https://support.google.com/googleplay/android-developer/answer/9859455)

### Inferences
- Whether Google treats a bank-offers info app as a "financial product or service" (forcing an organization account) is not stated; the policy text defines it as management or investment of money. An offers-only app is arguably outside that, but a company account avoids the question and a D-U-N-S is needed anyway for Apple. This is my reading.
- Because Georgia has no merchant support, Android monetization must be ads/affiliate off-platform; no Google Play IAP/subscription from a Georgian account (inference from the supported-locations table).
- Plan 14+ days and 12 testers for Android launch if a personal account is used; organization accounts are not described as subject to this test in the page I read (page only covers personal accounts).

### Gaps
- Full verbatim Financial Services policy text and any "informational apps" wording not obtained (fetch tool returned excerpts only); no explicit text found on apps that merely display offers.
- Not verified which declaration options Google expects for a cashback/bank-offer info app (the "Rewards, points... incentives" option exists but its scope is not defined in what I read).
- Whether Google's Georgia merchant limitation has changed after the page was cached was not checked; page date unknown.
- Google Play's own user-data/Account deletion policy page (account deletion requirement for apps with account creation) was not fetched.
- Google Play policy on use of third-party trademarks/impersonation (Impersonation / Intellectual Property policy) not fetched.

## 4. Do offers-only finance apps face extra review?

### Takeaway
No official source I found says offers-only finance apps get additional review. Apple's rule that could bite is 5.1.1(ix) and brand/IP rules; Google's lever is the Financial features declaration (mandatory for all) and the Financial Services policy's local-law disclosure clause.

### Cited Findings
- Apple: no text found that special-cases information/offers apps; closest are 5.1.1(ix), 3.2.1(viii), 4.2.2 (aggregator/marketing-materials concern), 3.2.2(iii). — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Google: every app must complete the Financial features declaration; "no financial features" is an allowed answer. — [Declaration help](https://support.google.com/googleplay/android-developer/answer/13849271)
- Google: "accessory loan or credit apps (loan calculators, loan guides, etc.)" are barred from accessing sensitive data such as photos and contacts (this is the only informational-app wording found, and it concerns loan apps). — [Financial Services policy](https://support.google.com/googleplay/android-developer/answer/9876821)

### Inferences
- Treat "extra review" as plausible but unconfirmed; mitigate with company enrollment, clear review notes, and no sensitive permissions.

### Gaps
- No empirical or official data on rejection rates for offers-only finance apps.
- Category choice (Finance vs Shopping/Lifestyle) effect on review not documented in sources read. Google requires Finance category only for personal-loan apps per the policy excerpt.

## 5. Localization (Georgian), age rating, privacy policy

### Takeaway
Georgian is not in Apple's App Store Connect metadata localization language list, so store listing text (name, description, screenshots) cannot be entered in Georgian there; Georgia's storefront default is English (U.K.). The in-app UI can still be Georgian (not verified from an official source). Privacy policy is mandatory on both stores. Age rating is questionnaire-based; an info app with ads is 4+ eligible.

### Cited Findings
- Georgian absent from Apple's metadata localization languages; Georgia row: "GEO | Georgia | English (U.K.)" with no additional languages. — [App Store localizations](https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations/)
- Apple age rating: questionnaire in App Store Connect; 4+ allows advertising and user-generated content; real-money gambling is 18+; answer honestly (2.3.6). Tiers now 4+, 9+, 13+, 16+, 18+. — [Age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/); [Guidelines 2.3.6](https://developer.apple.com/app-store/review/guidelines/)
- Apple privacy policy link required in metadata and in app (5.1.1(i)). — [Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Google privacy policy required for Data safety form even with no data collection. — [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)

### Inferences
- Georgian store listing is likely not possible on iOS; the English (U.K.) listing would need to cover Georgian users. Unverified whether Google Play supports Georgian listing language (not checked).
- Apple App Privacy "nutrition label" must be filled out in App Store Connect (guideline 2.3 references "privacy information"); details not fetched.

### Gaps
- Google Play supported listing languages (Georgian) not checked.
- Google Play content rating (IARC questionnaire) not fetched.
- Apple App Privacy label specifics, and whether local-only storage of bank/tier choices counts as "data collected", not fetched.
- Georgian legal requirements (e.g., personal data law, advertising/consumer law, bank-brand use) are outside these store pages and were not researched.
