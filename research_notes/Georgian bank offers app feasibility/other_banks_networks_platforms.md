# Other sources of card offers data in Georgia (beyond TBC, BoG, Credo, VTB, Liberty)

Research date: 2026-12-21. Method note: WebSearch and WebFetch return model-written summaries, not raw pages. Anything below marked "not checked" was not opened. Mastercard's own offers page returned HTTP 403 to the fetch tool, so Mastercard details come from search-result summaries only.

## 1. Licensed commercial banks and where the other banks publish offers

### Takeaway
Georgia has about 17 commercial banks plus digital banks (counts differ by source); an official NBG name list was not retrievable. Of the "other" banks, only Basisbank and Terabank were checked for offers: both publish offers as web pages (Basisbank as a card grid, Terabank as dated news posts). Halyk, Cartu, ProCredit, PASHA, Isbank, Ziraat and Silk Road were not checked.

### Cited Findings
- NBG's commercial bank supervision page defines a commercial bank but does not list any banks in the page text that was retrieved — [NBG](https://nbg.gov.ge/en/page/commercial-bank-supervision). No official NBG list was obtained.
- U.S. Commercial Service (as summarised by search) says that as of 1 June 2025 there were 17 commercial banks, including three digital banks — [trade.gov](https://trade.gov/country-commercial-guides/georgia-trade-financing). Not opened directly.
- Wikipedia (data "as of May 8, 2022", page edited March 2026, so stale) lists 14 banks: TBC, Bank of Georgia, Liberty, Basis Bank, ProCredit Bank, Credo, Terabank, Cartu Bank, Halyk Bank, VTB Bank Georgia, PASHA Bank Georgia, Isbank, Ziraat Bank, Silk Road Bank. Former: International Bank of Azerbaijan-Georgia, Caucasus Development Bank, FINCA Bank (reportedly integrated into Credo) — [Wikipedia](https://en.wikipedia.org/wiki/List_of_banks_in_Georgia_(country)).
- Kursiv (Dec 2026) reports Basisbank bought 95.99% of Liberty Bank in April 2026; Liberty stays a separate legal entity for now, merger expected in 9-12 months. Neo Georgian Bank was licensed in early October 2026. Freedom Bank (Kazakhstan) entity applied for a digital bank licence in September 2026 (not yet licensed). Halyk Bank Georgia is the only Kazakh-owned bank — [Kursiv](https://kz.kursiv.media/en/2026-12-10/engk-tank-profits-loans-and-new-players-georgian-banks-first-half-of-2026/). The article text was reported as partly garbled; verify.
- NBG has granted digital banking licences to Pave Bank Georgia and Paysera (Georgia) per NBG news titles; Governor said in June 2026 three digital banks operate — [NBG Pave](https://nbg.gov.ge/en/media/news/nbg-grants-a-digital-banking-license-to-pave-georgia-jsc), [NBG Paysera](https://nbg.gov.ge/en/media/news/nbg-grants-digital-banking-license-for-paysera-georgia). Only titles/snippets seen.
- Basisbank (bb.ge): "Special Offers" page is a card grid with filter tabs All / Cards / Deposit / Loans; each card is a link to a page with numeric ID and slug (e.g. /en/personal/offers/2757-visa-x-super). Expiry dates and partners not shown in the visible grid. Examples: "VISA x SUPER", "VISA x ROOMS KAZBEGI", "Exclusive Travel Offers for Basisbank Visa Signature Cardholders" — [bb.ge offers](https://bb.ge/en/personal/offers). Individual offers seen via search: Booking.com 4% cashback and Fast Track at Tbilisi airport for Visa Signature — [bb.ge Booking.com](https://bb.ge/en/personal/offers/2615-visa-s-da-bookingcom-is-shetavazeba-bazisbankis-premialuri-momkhmareblebistvis), [bb.ge Fast Track](https://bb.ge/en/personal/offers/2624-isargeblet-fast-track-servisit-visa-stan-ertad). Most Basisbank offers appear to be Visa-network offers re-posted.
- Terabank: no dedicated offers section visible in the news page; promotions are mixed into a paginated (23 pages) news list, newest first. Recent items: 31 Dec 2026 Ria transfer bonus (50 GEL in Tera Points); 14 Dec 2026 Visa 50% cashback up to 200 GEL at Biblusi, Pepela, Carter's; 2 Dec 2026 Super online store cashback; 11 Nov 2026 Ants accounting discount for Visa Business; 13 Oct 2026 Voulez-Vous cashback. Navigation has "Select" with "Offers" and "Benefits" pages not read — [Terabank news](https://terabank.ge/en/retail/news). Terabank also has joint Extra.ge and Wolt offers with Mastercard/Visa — [example](https://terabank.ge/en/retail/news/3185-mastercard-is-da-extra-ge-is-ertoblivi-shetavazeba).
- Format observation: both banks publish HTML pages only; no feed, API, or structured data was observed (not tested for sitemap, RSS or JSON-LD).

### Inferences
- Much of the "other bank" offer content is Visa or Mastercard network offers re-posted with bank branding, so scraping network pages may cover a large share (see section 2) while issuer eligibility would still need mapping.
- Terabank's offers are in dated news posts, which are scrapeable but unstructured (cap, minimum spend, date window in prose).
- After the Basisbank-Liberty merger, the two sites may consolidate.

### Gaps
- Official NBG list of licensed banks: not retrieved (nbg.gov.ge pages did not expose it). Current count (17 vs 19-20 with Neo Georgian) is unverified.
- Not checked: Halyk, Cartu, ProCredit, PASHA, Isbank, Ziraat, Silk Road, Neo Georgian, Pave, Paysera offers pages. Not checked: robots.txt/terms of any bank site; Terabank "Select > Offers" page.

## 2. Visa and Mastercard offer programs in Georgia

### Takeaway
Both networks publish public offer pages for Georgia (static HTML, no feed seen). Visa's Georgia page is a clean list with validity dates by card tier. Mastercard has a developer portal with an offers API (Priceless Specials), but it is issuer-only and the documentation found points to Asia-Pacific eligibility; no evidence of Georgian third-party access.

### Cited Findings
- Visa "Promotions in Georgia" is organised into For all cards / For premium cards / For commercial cards; each offer has image, "until" date, title, one-line description, and "Learn more" link; an archive lists past offers as bare links. No feed or API details on the page. Examples: Booking.com up to 4% cashback until 31 Dec 2026 (all cards); Avis up to 35% until 31 Dec 2026 (premium); SIXT up to 15% until 25 Oct 2027; GPI until 15 Jan 2027; Kutaisi Visa Business Lounge until 28 May 2027 (the search summary said 19 Mar 2027; the fetch said 28 May 2027 - conflicting, verify) — [Visa Georgia](https://visa.com.ge/en_GE/pay-with-visa/promotions.html). Partners include Bolt, Booking.com, Agoda, SIXT, Avis, TBC Insurance, Global Blue. Date formats are inconsistent on the page.
- Visa Georgia also has a "Visa privileges" page for premium cards — [Visa](https://ge.review.visa.com/en_GE/pay-with-visa/visa-privileges.html) (not opened). Domains visa.com.ge and ge.review.visa.com both serve similar content.
- Mastercard Georgia has offers-and-promotions pages in English and Georgian with cross-border offers (for cards issued outside Georgia, e.g. Republic 24 20%, Telegraph Hotel 30%, Sirajkhana 15%) and Priceless/premium perks (lounges, concierge). Search summaries say most cross-border deals run to 31 Dec 2026 — [Mastercard Georgia](https://mastercard.com/ge/en/personal/experience-mastercard/offers-and-promotions.html), [cross-border](https://www.mastercard.com/ge/en/personal/experience-mastercard/offers-and-promotions/travel/cross-border.html). Page fetch returned 403; details are from search summaries only.
- A Mastercard Georgia loyalty notice page exists (effective 9 Feb 2026) — [link](https://www.mastercard.com/ge/ka/loyalty-notice.html); content not read.
- Mastercard said Georgian cardholders have offers from 10+ local partners and 40+ worldwide — [GHN](https://eng.ghn.ge/news/11236) (search summary; date not confirmed).
- Mastercard Priceless Specials API: gives issuers access to Mastercard's offers database; access restricted to issuers with a valid production API key; OAuth 1.0a; retrieves offers, merchants, categories, countries, card products; eligibility described as Asia-Pacific — [docs](https://developer.mastercard.com/priceless-specials/documentation/). A separate Easy Savings Specials Merchant Offers API (130+ countries) has a third-party-developer onboarding path — [docs](https://developer.mastercard.com/easy-savings-specials/documentation/). Both from search summaries; not opened in full.
- Wolt has run Mastercard cashback promotions on its own site (e.g. World Elite 20%, 2023) — [Wolt](https://wolt.com/en/geo/tbilisi/article/allcities-mastercard-worldelite-cashback).

### Inferences
- Visa's page is the best single public source for network offers (dated, tiered). Mastercard Georgia content seems thinner and skewed to cross-border visitors.
- A third-party app is unlikely to get Mastercard API access without being an issuer or a negotiated partner.

### Gaps
- Visa developer portal / Visa offers APIs (e.g. Visa Offers Platform, Merchant Offers Resource Center): not searched or checked. Whether Visa's Georgia page is available for reuse: terms not checked.
- Whether Priceless Specials covers Georgia: not confirmed. Mastercard Georgia offers page text not read directly (403).

## 3. Merchant, loyalty, and coupon platforms

### Takeaway
No independent aggregator of bank card offers in Georgia was found. Extra.ge is a marketplace that banks and networks partner with, not an aggregator. The only "all offers in one app" claim found is Liberty's own CashBack program (a bank, and a competitor-owned data source).

### Cited Findings
- Extra.ge is described in its app listing as a shopping app/marketplace with 60,000+ offers from hundreds of merchants — [App Store](https://apps.apple.com/ni/app/extra-ge/id1531072354?l=en-GB). Banks run promotions there: TBC (Jan 2026 cashback to Loyalty Piggy Bank), Mastercard (July 2025, 20% to Extra balance), Visa (June 2024), Terabank (2023) — [Georgia Today](https://georgiatoday.ge/get-30-cashback-at-extra-with-tbc-cards/), [Terabank](https://terabank.ge/en/retail/news/3185-mastercard-is-da-extra-ge-is-ertoblivi-shetavazeba).
- Liberty CashBack: claims 500+ partners and to be the only Georgian loyalty program with a mobile app combining all offers (bank's own claim) — [Liberty](https://libertybank.ge/en/produqtebi/chemtvis/for-non-residents/cashback).
- Merchant-led campaigns with banks: Wolt (Mastercard, Terabank), Glovo (TBC), Bolt (Visa, TBC), tkt.ge, Biletebi.ge, Super (Visa/Terabank, Basisbank) — [Wolt](https://wolt.com/en/geo/tbilisi/article/mastercard-league-cashback), [Visa Bolt](https://ge.review.visa.com/en_GE/pay-with-visa/promotions/bolt.html), [Terabank](https://terabank.ge/en/retail/news).
- Visa Georgia lists TRE (transport booking app) and MY GPC / Pharmadepot pharmacy apps as partners — [Visa](https://visa.com.ge/en_GE/pay-with-visa/promotions.html).

### Inferences
- Merchant pages (Wolt, Extra, Super) are additional places the same offers are published, useful for cross-checking but not as a primary source.
- Partnering with Extra.ge or Liberty's program as a data source is speculative; no partner/API information was found.

### Gaps
- Not checked: Gift/Gold card sellers, retailer loyalty apps (Carrefour, Agrohub, Spar, Nikora, etc.), coupon sites. Searches for a Georgian coupon/aggregator site turned up none; absence is not proven.
- Extra.ge website itself, its partner terms, and any API: not opened.

## 4. Open data, government and NBG open banking/open finance

### Takeaway
NBG open banking covers account information and payment initiation (plus deposit and loan information sharing since Feb 2025). Nothing found covers promotions, offers, or product comparison. Open finance expansion is planned but no offers dimension is documented.

### Cited Findings
- NBG Open Banking page: mandatory APIs are account information sharing and payment initiation; additional services may be added in phases. No mention of offers, promotions or comparison — [NBG](https://nbg.gov.ge/en/page/open-banking).
- 27 Feb 2025 NBG added: recurring and future-dated payment initiation, variable recurring payments, deposit information sharing, loan information sharing. Offers/loyalty not mentioned. The article cites a German example of using deposit data to find best interest rates but does not say Georgian providers will do it — [NBG](https://nbg.gov.ge/en/media/news/nbg-launched-new-services-in-order-to-develop-open-finance-ecosystem).
- Standard is based on Berlin Group NextGenPSD2; framework first published Sept 2020, first-stage deadline 31 March 2021 (search summary) — [NBG](https://nbg.gov.ge/en/media/news/the-national-bank-of-georgia-and-the-banking-association-of-georgia-developed-the-framewor), [Paysera docs](https://developers.paysera.com/guides/open-banking-georgia). Access is for registered providers — [Open Banking Registry](https://nbg.gov.ge/en/page/open-banking-registry) (not read).
- Fintech Development Strategy (drafts Nov 2024, May 2025) includes broadening open banking to consent-based cross-sector data and a link to government open data; NBG and Bank of Korea knowledge partnership (2026) for an open finance model — [NBG strategy](https://nbg.gov.ge/en/page/fintech-development-strategy), [NBG news](https://nbg.gov.ge/en/media/news/the-national-bank-of-georgia-and-the-bank-of-korea-sign-a-bilateral-agreement-under-the-kn). Strategy PDFs not read.
- Usage: NBG reports open banking usage above 9.3 million over a year (title only) — [NBG](https://nbg.gov.ge/en/media/news/nbg-total-usage-of-open-banking-services-exceeds-9-3-million-over-the-past-year).

### Inferences
- Open banking cannot supply offers data. Deposit and loan info APIs could support rate comparison, not card promotions.

### Gaps
- Strategy PDFs and open finance roadmap not read; a possible offers or comparison element not ruled out beyond the pages above. NBG consumer comparison tools (if any) and Georgian government open data portal (data.gov.ge): not checked.

## 5. Official or commercial APIs/data providers for Georgian merchant/offer data

### Takeaway
No official or commercial API for Georgian bank or merchant offers was found.

### Cited Findings
- Only API-like sources found: Mastercard Priceless Specials (issuer-only, see section 2) and Easy Savings Specials (third-party onboarding path) — [Mastercard Developers](https://developer.mastercard.com/priceless-specials/documentation/), [Easy Savings](https://developer.mastercard.com/easy-savings-specials/documentation/support/).
- Bank sites and Visa Georgia expose static HTML only per the pages fetched.

### Inferences
- Any app would likely rely on scraping or manual curation, or on bilateral partnerships; legal and terms status not assessed.

### Gaps
- Visa developer APIs, Georgian data vendors, or offer-feed startups: not searched. Site terms/robots: not checked. Mobile app APIs of banks: not checked.
