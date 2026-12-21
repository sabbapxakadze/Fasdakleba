# How five Georgian banks (TBC, Bank of Georgia, Credo, VTB Georgia, Liberty) publish customer offers

Checked on 2026-12-21. "Opened" means I loaded the page in a browser (Playwright) or fetched it. Everything else is marked as read-only-about or not checked. I did not log in, submit forms or click anything.

## TBC Bank

### Takeaway
TBC has the most structured public offers feed of the five. The public page loads offers as JSON from an unauthenticated POST endpoint. Each offer has dates, a partner, an image, and segment/tier tags. The developer portal has no offers API.

### Cited Findings
- Opened https://tbcbank.ge/en/offers on 2026-12-21. The page title is "TBC Card Offers | Save with Discounts & Cashback Deals". It is rendered by JavaScript. The server HTML is a placeholder ("TBC") that a plain fetch tool returned, so the content only appears in a real browser.
- The page has these sections: "TBC Card Offers" (top carousel), "Concept Offers", "For Youth", "Loyalty Partners", "Credit Card Offers". Offers show a start date ("Starting: 22 December"), "Remaining days: N", or "Permanent". Examples seen: Cosmo (30% cashback, max 50 GEL), Magnolia Film Lab (30%, max 100 GEL), McDonald's (25%, max 50 GEL), Telavi Transport ("Permanent"). Concept examples were 0% installment auto offers (Opel, Citroen, Mercedes-Benz, Volvo, Hyundai) and Lotus.
- The page calls `POST https://apigw.tbcbank.ge/api/v1/marketing/entries/offer` (seen in the browser network log, HTTP 200, no login). The request body I saw was `{"filter":["ProductType:TBCCard","ProductType:TBCCardConcept"],"segment":"All","locale":"en-US","pageIndex":0,"pageSize":10}`. The `locale` field takes values like en-US, so Georgian is presumably available (not tested).
- The response was paged. `totalCount` was 322 and `totalPages` 33 at pageSize 10 for the filter "TBCCard + TBCCardConcept, segment All". This is the best count I have for TBC, but it may include expired or future items and was only one filter combination.
- Fields in each offer: `title`, `description` (free text with the conditions, cap and dates), `startDate`, `endDate` (ISO, e.g. 2026-12-21T00:00:00 to 2026-12-22T23:59:00), `slug`, `image`, `segments` (list of label + isHidden), `partner` (title, slug, logo, link URL, partner-level `segments` such as "Pay Later"). There is no structured percent, cap or location field. Percent and cap exist only inside `title` and `description` text.
- Eligibility: it is partly structured and partly in text. Offer `segments` use labels such as "For Youth", "Concept", "For Everyone", "Expats" and "TBC Cards", and some are flagged `isHidden: true`. The description text names eligible products, for example "with a new TBC Card or an Ertguli Credit Card" (Voulez-Vous), "New TBC Card, New TBC Concept Cards, or an Ertguli Credit Card" (Copter Tech), "a new TBC Card, a Pupil Card, or an Ertguli Credit Card" (DeFacto). So tier eligibility is mainly free text plus segment tags and is not consistent across offers.
- Dates and change rate: many offers were one or two days long (e.g. 21-22 Dec, 25 Dec, 26 Dec), and the page showed offers starting on nearly every day through 26 Dec. This indicates daily or near-daily turnover, at least in the pre-New-Year period.
- Website content comes from a CMS API, `https://apigw.tbcbank.ge/api/v1/sites/...` (seen in the network log). Images are on a Contentful CDN (images.eu.ctfassets.net).
- Developer portal: opened https://developers.tbcbank.ge (WebFetch). The API reference lists these categories: BIS Accounts, BIS Transfers, Open Finance Identity Assurance, TBC Ecommerce, Online Installments, OpenBanking AIS, OpenBanking Payments and Payments V2, TBC ID. The fetch result showed no offers, promotions, discounts or cashback API. I read the category list from a summarized fetch, not every endpoint page.
- Loyalty: the page has a "Loyalty Partners" section ("Find what Loyalty partner offers"). Georgia Today, a secondary news source, describes the TBC "Loyal" card as usable at more than 4,000 locations with cashback offers up to 50%, which must be activated in TBC Mobile Bank and paid at TBC POS terminals: [Georgia Today](https://georgiatoday.ge/tbc-save-more-with-new-tbc-cards-at-partner-locations-100-cashback-on-bolt-food-annual-subscription/) (search snippet only, not opened). Some offer descriptions say "instant cashback". I did not open the loyalty partners page or confirm how TBC points interact with offers.

### Inferences
- The `apigw.tbcbank.ge` offers endpoint is an undocumented internal API for the website. It is public in practice but is not a documented or licensed data feed. I did not check the terms of use, rate limits or CORS rules. Using it in a product would need the bank's permission.
- Personalization by tier could work on TBC using `segments` plus text matching, but "Concept" (premium) and basic cards are separated only by tag and text.

### Gaps
- Georgian-language response not fetched.
- Whether the mobile app shows more or different (personalized) offers than the website is unknown (app not accessible).
- Loyalty Partners page and TBC points rules not opened.
- Full count by filter (Concept only, For Youth only, expired offers) not collected.

## Bank of Georgia (BOG)

### Takeaway
BOG runs a dedicated Offers Hub, but I could not read its content: the page did not render in my browser. BOG's developer portal has no offers API in its listed sections. I can say very little about BOG offer structure from first-hand reading.

### Cited Findings
- Opened https://offers.bog.ge. It redirected to https://bankofgeorgia.ge/ka/offers-hub/main. The page body stayed empty after 5 seconds. The HTML loads a JavaScript micro-frontend (an import map with `@bog/bog-ge-elements`). I saw no data requests in the network log. I therefore do not know the format, fields or count. This is "not checked" for content. It could be bot/headless detection or a rendering failure; I did not determine which.
- https://bankofgeorgia.ge/en/promotions and https://bankofgeorgia.ge/en were also blank when opened in the browser. A fetch tool returned only the page title. I did not find a working English offers page.
- BOG annual reports describe offers.bog.ge: "In 2022 the bank launched a dedicated web page, offers.bog.ge, where customers can look for offers... filter by card and offer type", and an "Offers Hub" in the mobile app. The 2022 report says about 8,000 merchants accepted PLUS points at 31 Dec 2022 (up from about 250 at the start of the year). Source: [BOG Group Annual Report 2022](https://ramad.bog.ge/s3/BogGroup/2023/10/Bank-of-Georgia-Group-PLC-Annual-Report-2022.pdf). I got this from a search summary and did not open the PDF myself, and it is old (2022).
- Offers also appear as blog posts under https://bankofgeorgia.ge/blog/shetavazebebi/ with sub-categories in the URL such as `solo-shetavazebebi` and `plus-da-american-express` (seen only as search result URLs, not opened). This suggests offers are tagged by product (SOLO, PLUS, Amex) in blog content. Example URL: https://bankofgeorgia.ge/blog/shetavazebebi/solo-shetavazebebi/jazz-club-1984-adgili-sadats-musikaluri-tavgadasavlebi-itsqeba/ (not opened). A PLUS partners page at https://bankofgeorgia.ge/ka/retail/baratebi/plus-card/partners also exists (search result only, not opened).
- Developer portal: fetched https://api.bog.ge/docs/en/. api.bog.ge itself redirects (301) to https://businessmanager.bog.ge/. The docs navigation lists: Payment Manager, Business Internet Banking, Link Payment, Billing, Open Banking overview, Identity Assurance, Open Finance AIS, PIS, XAIS, XPIS, and iPay (deprecated). No offers, promotions, discounts or cashback API appears. PLUS points are mentioned once, as a payment option in Online Payments. This is based on the navigation list from the docs index page; I did not open each section.
- Loyalty: PLUS points are earned on debit card payments at BOG POS and can be spent at partners (BOG annual report 2022, as above, via search summary). BOG "Set" packages page says L-package members get 10% when paying with PLUS points and 2X PLUS with Amex PLUS at supermarkets and gas stations (search summary of https://bankofgeorgia.ge/en/retail/set, wording said to be inconsistent; not opened).

### Inferences
- BOG offers appear tied to products (SOLO, PLUS, Amex) in the blog taxonomy, so tier-awareness is probably possible, but I have no direct evidence of per-offer eligibility fields.

### Gaps
- Offers Hub content, count, fields and any JSON endpoint: not checked (page did not render).
- Whether the hub requires login for full content: unknown.
- Georgian vs English parity: unknown.
- BOG Solo/Premium eligibility text per offer: not seen.

## Credo Bank

### Takeaway
Credo's public Promotions page lists 12 current items, mostly product promotions (auto loans, deposits, expat banking, SWIFT fees), not merchant cashback. Items have end dates only, and there is no card-tier field. I found no developer offers API.

### Cited Findings
- Opened https://credobank.ge/en/promotions. The title is "Promotions - Check Promotions tailored to You | Credo Bank". The page is server-rendered (Next.js static assets) and lists 12 cards with a "Current" / "Completed" filter. Each card shows one end date and a "Learn More" link. I saw dates of 31 Dec 2026 and 1 Jan 2027.
- The 12 current items: Video Banking for Foreign Citizens; zero-commission SWIFT transfers in USD and EUR; electric-car auto loan at Solar Auto; auto loan at Citroen; special deposit offer for emigrants; auto loan at E-Motors Georgia; Mate Motors car offer; Credo Bank Welcomes Expats; Premium Banking for Expats; Topevs; Changan; Special Offers for Expats.
- Detail pages follow the pattern https://credobank.ge/en/promotions/{slug}, for example /en/promotions/citroen-offer, /en/promotions/mate-motors, /en/promotions/swift-rcheuli. I did not open any detail page, so I cannot say what fields or eligibility text they contain.
- All dates in the list are at or after 31 Dec 2026, so many promotions end together at year end. I did not see start dates on the list.
- I saw no merchant discount or cashback list on this page. A separate search found Credo blog-style pages (e.g. https://credobank.ge/en/?p=18831) that may be card-related promotions (search results only, not opened).
- No developer portal or offers API for Credo was checked. I did not search for one.

### Inferences
- Credo's promotions are mainly acquisition/product promos, so they are a weaker fit for a merchant-discount aggregator than TBC or Liberty.

### Gaps
- Detail pages, Georgian version, Credo card tiers, any loyalty program, and any developer or partner API: not checked.
- The page markup was not inspected for embedded JSON.

## VTB Bank (Georgia)

### Takeaway
I found no public offers or promotions pages on VTB Georgia's current site. The site appears reduced to a minimal presence.

### Cited Findings
- Opened https://vtb.ge. It redirected to https://vtb.ge/ge/assets-for-sale ("Assets For Sale"). The page links only to Individuals, Business, About the bank, Agreements, Exchange rates, Assets for sale, Financial reporting, Public information, Bank details, Ethics code, and social links (Facebook, YouTube, Twitter, Instagram, LinkedIn). Footer says "2017 VTB".
- https://vtb.ge/en/promotions and https://vtb.ge/ka both returned HTTP 404 in the browser. https://www.vtb.ge/en returned 404 via curl after redirecting. A fetch of https://www.vtb.ge/en failed with a certificate error ("unable to verify the first certificate").
- Only old VTB offer material found: a 2015 "World of Privileges" program with class-based discounts (5 to 30%, Infinite/Platinum/Gold Visa) per [Finchannel](https://finchannel.com/the-program-world-of-privileges-has-launched-for-the-holders-of-premium-visa-cards-of-the-vtb-bank-georgia/43581/american-business-trends/press-releases/2015/04/) (search snippet only, not opened). It is 11 years old and I have no evidence it still exists.
- VTB Bank (Georgia) is on the OFAC list under Russia-related sanctions (secondary sanctions risk) per a search summary citing [OFAC](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=18726) (not opened by me). Its 2025 audited statement had a disclaimer of opinion per the same search summary (not opened). I did not verify either. This may be relevant to whether it is worth including in the app.

### Inferences
- The site looks like it no longer actively promotes retail offers, but I cannot rule out offers in an app, on social media or on pages not linked from the home page.

### Gaps
- Social media pages not checked. App not checked. Whether the "Individuals" section (https://vtb.ge/ge/individuals) lists any card benefits: not opened.
- Developer portal: none found; not searched deeply.

## Liberty Bank

### Takeaway
Liberty publishes offers on a separate public site, cashback.ge, as server-rendered HTML with categories, percentages, dates for time-limited promos and an "Activation" step. Liberty also has a "Partner Developers" page and a mobile app; the app is not accessible to me.

### Cited Findings
- Opened https://libertybank.ge/en/produqtebi/chemtvis/for-non-residents/cashback ("CashBack - Liberty"). It says the program has "more than 500 partner companies", is "the only loyalty program in Georgia with a mobile application that combines all offers on one platform", and pays instant money back ("You get the money instantly, not the points") with an SMS after each payment. Payment must be made with a Liberty card at the Liberty terminal at the partner. It lists example rates (Nikora 3%, Socar 3%, PSP 5%, Aversi 5%, Badagi 7%, Salamandra 10%, Aroma Coffee 15%). The page has no date, so the numbers may be stale.
- Opened https://cashback.ge/en. The page content was in Georgian, and displayed a count of "3 აქცია" (3 promotions) at the top and then permanent offers. Each offer card has: merchant name (Georgian and Latin), category (e.g. Health and Beauty, Clothing and Accessories, Home, Auto/Moto, Everything for kids, Gifts), description, percent, a type label, a date range for promos (e.g. "20 December - 27 December"), and an "Activation" button. There are filters for category and city ("Choose category", "Choose city").
- Time-limited examples seen: Adamo Spa 35% cashback with a Liberty Visa card, 20-27 Dec; Posteration 60% on 20-21 Dec with a 100 GEL cap; Tresor 50% on 20-21 Dec with a 100 GEL cap. Regular examples: Mihouse 3%, Nikora 3%, PSP 5%.
- Eligibility: in the cards, restrictions appear in the description text, for example "with a Liberty Visa card" and "when paying with a Top|Card only the installment-reallocation offer is available" (translated from Georgian). So eligibility by card is in free text and not a separate field. The "Top|Card" wording suggests a card product distinction, but I did not verify what Top|Card is.
- Per-offer detail URLs follow https://cashback.ge/ka/offer/{id}/{slug}, e.g. https://cashback.ge/ka/offer/2887/nikora-supermarket-%E2%80%A2-nikora-supermarketi. I counted 12 offer links on the first page of the home listing, so the page seems to paginate or load more; total count not determined.
- The "Services for me" menu on the Liberty site includes "Partner Developers" (https://libertybank.ge/en/partner-developers) and "Liberty Partner" (https://libertybank.ge/en/produqtebi/chemtvis/liberty-partners). I saw these links but did not open them, so I do not know whether they are about developer APIs or real-estate developers (it is likely the latter, given the "Partner Developers"/Installment context, but that is a guess).
- The Liberty online banking login page URL (seen in link list) requests scopes including `cashback_api_global`, which means an authenticated cashback API exists behind login. That is authenticated customer data, not a public offers feed. I did not open it or call it.
- I opened no Liberty developer API portal and searched for none.

### Inferences
- cashback.ge is the most scraper-friendly source of the five for a first prototype, as the HTML is server-rendered with consistent fields. Scraping terms were not checked.
- Activation is part of the flow ("Activation" buttons), so some offers need the customer to activate them before paying. This does not show whether activation needs login.

### Gaps
- Total number of offers on cashback.ge: not counted.
- Whether the cashback.ge site loads data from a JSON API: network log showed only analytics calls; I did not search for an offers endpoint further.
- Georgian page of libertybank.ge, Liberty card tiers (Visa Signature, Top|Card, etc.): not opened.
- Developer or partner API: not checked.

## Cross-bank notes
- Only TBC's offers feed was seen as JSON, and it is undocumented. None of the TBC (developers.tbcbank.ge) or BOG (api.bog.ge/docs) portals lists an offers API in its navigation as I read it. The BOG list came from a summarized fetch of the docs index and the TBC list from a summarized fetch of the portal home page.
- One tool oddity: loading libertybank.ge/en once landed on bankofgeorgia.ge/en/privacy-notice in my browser; curl showed libertybank.ge returning HTTP 200 with no redirect. I treated this as a browser-session artifact and not as evidence of anything about either bank.
- Visa Georgia also lists network-wide promotions (https://visa.com.ge/en_GE/pay-with-visa/promotions.html, search result only, not opened). Not bank-specific.
- Terms of use for automated reading were not checked on any site.
