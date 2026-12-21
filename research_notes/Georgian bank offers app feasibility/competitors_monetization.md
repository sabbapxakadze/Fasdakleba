# Competitors and monetization for a Georgian cross-bank card offers / cashback aggregator app

Research date: 2026-12-21. Method note: WebSearch returned summarized results (not raw pages), and WebFetch was used on a few pages. I did not open Google Play or any Telegram/Facebook page directly, and no App Store listing for a Georgian aggregator was successfully read (the ESCARD page returned 404). Items marked "unverified" rest on search summaries only.

## A. Existing similar apps/sites in Georgia

### Takeaway
Only one true cross-bank aggregator was found: mapi.ge/cashback (a website, Russian-language, owner not stated, ~1,300 offers across TBC, BoG, Liberty, Credo). Banks run their own single-bank loyalty apps (Liberty CashBack is the closest to an in-house aggregator). No Georgian app with disclosed user numbers or monetization was found.

### Cited Findings
- mapi.ge/cashback lists active cashback and partner discount offers from TBC, Bank of Georgia, Liberty and Credo in one filterable list (filters: bank, segment, category, deadline). The page counter showed 1,256 of 1,316 offers when fetched. It says the list "updates automatically" (in Russian) but gives no timestamp, data source, owner, user numbers, ads or affiliate disclosure on the part I read. Offers link out to bank sites and cashback.ge. No app or Telegram channel mentioned. Only the first 100,000 of ~232,000 characters were read. — [mapi.ge/cashback](https://mapi.ge/cashback)
- The same site's navigation (exchange rates, transfers, USDT, insurance, business, services; Tbilisi/Batumi city selector) suggests a general finance-services site, per the fetch summary; this is an inference, not a stated fact. — [mapi.ge/cashback](https://mapi.ge/cashback)
- Liberty Bank's CashBack program: app plus cashback.ge; users activate an offer, then pay with a Liberty card; partner counts are stated inconsistently ("more than 400" vs "more than 500" partners) on Liberty's own pages (marketing claims). Liberty describes it as the only loyalty program in Georgia with a mobile app that combines all offers on one platform (marketing claim, single-bank). — [Liberty CashBack](https://libertybank.ge/en/produqtebi/chemtvis/for-non-residents/cashback), [Liberty cashback.ge page](https://www.libertybank.ge/en/cashback.ge)
- App Store listing "Cashback 365" is published by JSC Liberty Bank (per search summary). — [App Store](https://apps.apple.com/us/app/cashback-365/id1470043867)
- cashback.ge page shows only Liberty login links in the fetched portion; owner, other banks, commission terms not stated. — [cashback.ge](https://cashback.ge)
- TBC, BoG and others run their own offers pages: TBC offers page ([tbcbank.ge/en/offers](https://tbcbank.ge/en/offers)); BoG PLUS points and AmEx offers ([Entrepreneur.ge](https://www.entrepreneur.com/ka/siakhleebi-da-tendentsiebi/ar-gamorchet/501360)); Mastercard Georgia lists international cardholder offers valid to 31 Dec 2026 ([Mastercard GE](https://www.mastercard.com/ge/ka/personal/experience-mastercard/offers-and-promotions/travel/international-offers.html)); Visa Georgia has offers pages ([Visa GE](https://ge.review.visa.com/en_GE/pay-with-visa/visa-privileges.html)).
- A Russian-language reviewer said cashback in Georgia is weakly developed and BoG's is internal points (anecdote). — [iGuides review](https://www.iguides.ru/main/other/ne_khuzhe_chem_nashi_obzor_gruzinskogo_bankovskogo_prilozheniya_bank_of_georgia_vy_udivites/)

### Inferences
- mapi.ge shows scraping/automated collection of bank offers is technically feasible at ~1,300-offer scale, but this is not confirmed (data source not stated).
- The cross-bank niche appears thinly occupied, but my search tools are weak on Georgian-language and Telegram/Facebook content, so absence is not proof.

### Gaps
- ESCARD (App Store, developer "APOLLO LLC", free, Georgian/English, iOS 14.1+, no in-app purchases, "collects no data" per search summary) is a discount/benefit-card app; page returned 404 on direct fetch, so what it covers and whether it includes bank offers is unverified. Search summary: [App Store ESCARD](https://apps.apple.com/mg/app/escard/id1673793652).
- Telegram and Facebook channels aggregating offers: none found; not directly searched on those platforms.
- Google Play listings for Georgia: not checked. Download counts: not found for any app.
- Georgian loan/deposit/card comparison sites (e.g. compare-type portals): searches returned only US-state Georgia results; none found. I could not verify existence or absence.
- Owner, data sourcing and monetization of mapi.ge: not stated.

## B. Regional and global comparables, data sourcing, and revenue

### Takeaway
Global comparison sites (NerdWallet, Bankrate) earn mainly pay-on-approval referral fees from issuers; cashback tools (Rakuten, Honey) earn merchant commission and share part with users; card-benefit trackers (CardPointers) use subscriptions. Regional matches: Turkey's Hangikredi (comparison plus campaigns; revenue partly paid reports, likely referrals) and Kaspi (bank-owned super-app earning from seller fees, ads, delivery).

### Cited Findings
- NerdWallet: financial institutions "may compensate us"; paid when someone applies or is approved. — [NerdWallet support](https://support.nerdwallet.com/en/articles/14036067-how-does-nerdwallet-make-money)
- Bankrate: earns a fixed fee from the issuer when an application is approved or account opened; says the fee may affect how, where and in what order products appear. — [Bankrate advertising disclosure](https://www.bankrate.com/advertising-disclosure)
- Critics say commission-based sites can favor paying products and omit non-paying ones such as credit unions (secondary commentary). — [Gerald summary](https://joingerald.com/learn/financial-wellness/why-nerdwallet-recommendations-differ)
- Rakuten: stores pay commission for referred shoppers; Rakuten keeps a portion and passes the rest as cash back. — [Rakuten help](https://www.rakuten.com/help/article/how-does-rakuten-work-360002117047)
- Honey: affiliate-based, merchants pay per referred sale, typically through affiliate networks; reported commissions 0.5-10% come from secondhand sources (unverified). Honey later faced an affiliate backlash (details not verified here). — [ProductMint](https://productmint.com/the-honey-business-model-how-does-honey-make-money/), [ThinkInsights](https://thinkinsights.net/index.php/strategy/honey-affiliate-backlash)
- CardPointers (US card-benefits app): paid CardPointers+ annual/lifetime subscription, plus affiliate/revenue-share. A $20K/month on <1K monthly downloads figure is a third-party Adapty estimate, not audited. — [RevenueCat case study](https://revenuecat.com/customers/cardpointers), [Adapty](https://adapty.io/paywall-library/cardpointers-for-credit-cards/)
- Savewise (US): Pro subscription adds offer history and auto-activation of card-linked deals. — [Upgraded Points](https://upgradedpoints.com/news/savewise-app-launch/)
- Mastercard "Offers for Publishers" API lets publishers (banks, fintechs) show card-linked merchant-funded offers in apps. No publisher fee found. Access path for a non-bank in Georgia: not verified. — [Mastercard developer docs](https://developer.mastercard.com/product/priceless-platform)
- Turkey, Hangikredi: app has a "Kampanyalar" section with bank campaigns plus its own; sells a paid "Financial Report"; says bank offers in AI-chat searches come via its comparison services. Commission terms not found. — [Hangikredi mobile app](https://www.hangikredi.com/mobil-uygulama), [Hangikredi](https://www.hangikredi.com/bilgi-merkezi/en-cok-puan-veren-kredi-karti/)
- Kazakhstan, Kaspi: mainly a third-party marketplace; seller fees, delivery and advertising; take rate 12.7% FY (13.1% in Q4) in the cited analysis; it is bank-owned, not an independent aggregator. — [Videtté Capital summary](https://videttecapitalresearch.substack.com/p/kaspikz-deep-dive-and-valuation-kspi), [Kaspi IR](https://ir.kaspi.kz/)
- Armenia: search found only single-bank apps (Idram&IDBank, Ineco, Ameria) with partner offers; no cross-bank aggregator found. — [Idram&IDBank](https://apps.apple.com/am/app/idram-idbank/id558788989)
- Russia: ProCash and similar apps track card cashback categories for Russian cards only. — [App Store ProCash](https://apps.apple.com/app/id6752288154)

### Inferences
- Models that work abroad depend on large volumes (US) or on bank/ecosystem ownership (Kaspi). Cross-bank offer display alone has no obvious payer unless banks or merchants pay for it.
- A subscription model like CardPointers relies on users holding many cards and chasing points; Georgian cashback is mostly single-bank loyalty points, so demand is unproven.

### Gaps
- Azerbaijan, Baltics, Eastern Europe comparables: not researched in depth (no findings).
- Kudos and Banki.kz/Sravni revenue details: not found.
- How comparables obtain data (APIs vs scraping vs bank feeds): only Mastercard's API and mapi.ge's unstated method found.

## C. Monetization evidence in Georgia and market size

### Takeaway
Georgian banks run customer-facing referral programs (TBC: GEL 8 each) but I found no public affiliate/partner program for third-party sites or app publishers. Market size is small but card-dense: ~10.3m active debit cards, 3+ cards per adult, ~3.94m people, iOS ~30%.

### Cited Findings
- TBC referral (customer-to-customer, not for third parties): referrer and new customer each get GEL 8 in the Loyalty Money Box if the invitee is a first-time adult Georgian citizen who registers in TBC Mobile Bank, gets a free card, and makes one payment of at least GEL 5; no cap on invites. — [Georgia Today, 22 Jun 2026](https://georgiatoday.ge/one-invitation-double-rewards-tbc-introduces-new-referral-feature-in-mobile-banking/). An earlier version (Dec 2025) reportedly paid GEL 15 after three payments (search summary, not opened). Terabank also has a referral program ([Terabank](https://terabank.ge/en/retail/services/25-reperalebis-programa)).
- Population: Geostat 1 Jan 2026 is 3,941.1 thousand; the 2024 census counted 3,929,581. The "~3.7m" figure in the brief is not supported. — [Geostat](https://geostat.ge/media/78328/Number-of-Population-as-of-January-1%2C-2026.pdf)
- Mobile OS (StatCounter, web traffic estimate): Android 70.46%, iOS 29.54% for November 2026. Search summaries showed earlier 2026 months at roughly 32-36% iOS, so the share fluctuates by month. — [StatCounter Georgia](https://gs.statcounter.com/os-market-share/mobile/georgia)
- Cards (NBG, via news): 10,346,892 active debit cards at end of Aug 2025 (9,176,105 a year earlier); 761,484 credit cards in July 2025; network share of active debit cards Mastercard 54.5%, Visa 27.9%, AmEx 14.3%. — [Trend/NBG-based reporting](https://www.trend.az/scaucasus/georgia/4230716.html), [Commersant](https://commersant.ge/en/news/business/mastercard-still-remains-the-leader-in-georgia-there-are-more-than-103-million-debit-cards-in-circulation) (secondary reporting of NBG data; I did not open the NBG primary file).
- Adult cards: Galt & Taggart report cited as >3 cards per adult in 2025 (2.3 in 2019, 3.2 in 2024); secondary, not verified at source. — search summary of [NBG/news results](https://nbg.gov.ge/en/media/news/nbg-american-express-s-decision-to-open-its-payment-scheme-marks-a-significant-step-towar)
- App-store downloads: Apple and Google do not pay developers for downloads. This is general platform knowledge; I did not fetch an official source for it. CardPointers' paid subscription/in-app purchase route is the way stores generate revenue for developers, with platform commission.
- Comparison-site models from search: US sites such as Datatrac state the bank pays them if a user finds a loan through their service (referral fee). — [Datatrac](https://www.datatrac.net/rates/savings/Georgia/Atlanta/607) (US state, not the country; only shows the model type)

### Inferences
- Banks pay customers GEL 8 per activation, which suggests their own acquisition cost is at least in that range for simple mobile-bank signups; a third-party referral fee, if any bank agreed to one, is unknown and could be higher or lower. No Georgian affiliate rate was found.
- With ~3.9m people and iOS ~30%, a paid subscription audience is small; sponsored placements and per-lead fees from banks/merchants look more plausible than consumer subscriptions, but this is untested.

### Gaps
- No evidence found of TBC, BoG, Credo or Liberty partner/affiliate programs open to third parties; not confirmed either way.
- No Georgian comparison site found, so no local evidence on loan/deposit referral fees.
- Georgian smartphone penetration and internet-banking use (Geostat tables exist but values not extracted); average revenue per user, ad rates, sponsored-placement prices: not found.
- Official NBG card statistics not opened directly.

## D. Risks: bank pushback, neutrality, sponsored-content labeling

### Takeaway
Georgian advertising law requires advertising to be recognizable and prohibits unlabeled promotion in non-advertising content, and sets conditions for comparative advertising. No Georgian-specific rule on affiliate disclosure for comparison sites was found. Bank pushback is not evidenced either way.

### Cited Findings
- Law of Georgia on Advertising, Art. 4(1): advertising must be immediately perceivable as an advertisement without special knowledge or technical means. Art. 5(1): drawing concentrated attention to a specific trademark, seller or similar in non-advertising content without prior warning that it is advertising is prohibited. — [Matsne](https://matsne.gov.ge/en/document/view/31840) (read via fetch summary; article numbering from that summary)
- Art. 12-1: comparative advertising permitted only if conditions are met, including comparing goods for the same needs, impartial comparison of material, verifiable, common features, no discrediting competitors, no unfair use of a competitor's trademark reputation. A comparison of banks' offers could be argued to fall near this; whether a third-party aggregator is "advertising" under it is a legal question I did not resolve. — [Matsne](https://matsne.gov.ge/en/document/view/31840)
- Art. 3(3): advertising that misleads consumers by exploiting trust or lack of knowledge is unfair. — [Matsne](https://matsne.gov.ge/en/document/view/31840)
- Art. 13: sponsorship is defined as contribution on condition the sponsor's products are advertised; sponsor is the advertising customer and the sponsored party the disseminator. Art. 4(14-1): advertising of funds raised by entities not registered with the National Bank is prohibited. — [Matsne](https://matsne.gov.ge/en/document/view/31840)
- Neutrality vs paid ranking: Bankrate itself discloses that its fees may affect product order; NerdWallet's differing recommendations are criticized. — [Bankrate](https://www.bankrate.com/advertising-disclosure)

### Inferences
- Paid or sponsored placements in the app would likely need a clear "advertisement" label under Art. 4-5, and rankings should not be presented as neutral if paid. This is my reading of the statute summary, not legal advice.
- Scraping offers from bank sites may breach bank site terms; I did not check any bank's terms.

### Gaps
- Any report of bank pushback against aggregators in Georgia: nothing found.
- NBG consumer-protection or financial-product advertising rules for intermediaries: not found (NBG regulation PDF list surfaced but not read).
- Bank site terms on scraping/data use, Georgian data-protection law implications (e.g. linking user cards): not researched.
- The matsne text was read through a summarizing fetch, and the law may have been amended; check the current consolidated version and an English-vs-Georgian discrepancy.
