# Georgian bank websites: terms of use, copyright notices and robots.txt (reuse of offer content, automated access)

Checked 2026-12-21. Wording is reported as found, with no legal interpretation. Fetch method per item is stated. "Not checked" means I could not open or read it.

Method notes: robots.txt was fetched with curl (raw bytes) and WebFetch. Terms pages were read with curl (Liberty), or via a Playwright browser rendering (TBC). A few quotes below come from WebFetch summaries and are marked "summary-tool quote". Those are less reliable than raw text.

## 1. robots.txt and sitemaps (are offer pages disallowed?)

### Takeaway
Of the five required banks, none disallows its offer pages for ordinary crawlers. Credo and Liberty allow everything. BOG disallows only /api/, a few internal pages and tracking-parameter URLs. TBC and VTB serve no real robots.txt file. Basis Bank (bb.ge) explicitly blocks many AI-training crawlers.

### Cited Findings
- **TBC (tbcbank.ge)**: https://tbcbank.ge/robots.txt returns HTTP 200 but the body is the site's single-page-app HTML shell (title "TBC"), not a robots.txt. No directives found. Same for www.tbcbank.ge. This is a soft-200 fallback page, so I treat it as "no robots.txt file found", not as "allow all". — [tbcbank.ge/robots.txt](https://tbcbank.ge/robots.txt)
- **Bank of Georgia (bog.ge / bankofgeorgia.ge)**: bog.ge/robots.txt 301-redirects to bankofgeorgia.ge. Verbatim relevant lines from https://bankofgeorgia.ge/robots.txt:
  - `User-agent: *` / `Disallow: /api/` / `Disallow: /api/auth/` / `Disallow: /mock-page.html` / `Disallow: /sitemap-mock.xml` / `Disallow: /workplace.html` / `Disallow: /unsupported/` / `Disallow: *?tknfv=` / `Disallow: *fbclid=` / `Disallow: *?utm_` / `Disallow: *&utm_`
  - Comment in file: "# AI training crawlers: allowed, but rate-limited (every prerendered request is a headless-Chrome render)"; group `User-agent: GPTBot / ClaudeBot / meta-externalagent / CCBot / Amazonbot` has `Crawl-delay: 10`, `Disallow: /api/`, `Disallow: *?tknfv=`, `Disallow: *fbclid=`.
  - `User-agent: Bytespider` / `Disallow: /` (comment: "Aggressive scrapers with no search or preview value").
  - `Sitemap: https://bankofgeorgia.ge/sitemap_index.xml`, which lists sitemap-ka.xml and sitemap-en.xml.
  - Offer pages: sitemaps list https://bankofgeorgia.ge/ka/offers-hub/main, /offers-hub/catalog, /offers-hub/bnpl-catalog (and /en/ equivalents). None of these paths is disallowed. — [robots.txt](https://bankofgeorgia.ge/robots.txt), [sitemap_index.xml](https://bankofgeorgia.ge/sitemap_index.xml)
- **Credo (credobank.ge)**: whole file is `User-agent: *` / `Disallow:` / `Sitemap: https://credobank.ge/sitemap.xml`. Empty Disallow means nothing is disallowed. Sitemap includes https://credobank.ge/promotions/... pages (e.g. /promotions/kera-partnership-offer, /promotions/brand-house-offer). — [robots.txt](https://credobank.ge/robots.txt), [sitemap.xml](https://credobank.ge/sitemap.xml)
- **VTB Georgia (vtb.ge)**: https://vtb.ge/robots.txt returns HTTP 404 (curl). WebFetch of the same URL failed with "unable to verify the first certificate", so only the curl result is solid. No sitemap reference found (https://vtb.ge/sitemap.xml also 404). — [vtb.ge/robots.txt](https://vtb.ge/robots.txt)
- **Liberty (libertybank.ge)**: whole file is `User-agent: *` / `Allow: /` / `Sitemap: https://libertybank.ge/_cmssitemap`. Sitemap contains /ka/produqtebi/chemtvis/liberty-partners among others. — [robots.txt](https://libertybank.ge/robots.txt), [sitemap](https://libertybank.ge/_cmssitemap)
- **Basis Bank (bb.ge, also basisbank.ge)**: Cloudflare-managed robots.txt with content signals. Verbatim: `User-agent: *` / `Content-Signal: search=yes,ai-train=no,use=reference` / `Allow: /`. Then `Disallow: /` for named crawlers including Amazonbot, Applebot-Extended, Bytespider, CCBot, ClaudeBot, Diffbot, Google-Extended, GPTBot, omgili, anthropic-ai, Claude-Web, cohere-ai, MistralAI-Training, meta-externalagent, GoogleOther, Baiduspider, PetalBot and others (list continues past what I read). The file's header comment states: "ANY RESTRICTIONS EXPRESSED VIA CONTENT SIGNALS ARE EXPRESS RESERVATIONS OF RIGHTS UNDER ARTICLE 4 OF THE EUROPEAN UNION DIRECTIVE 2019/790". — [bb.ge/robots.txt](https://bb.ge/robots.txt)
- **Terabank (terabank.ge)**: /robots.txt returns HTTP 404. — [terabank.ge/robots.txt](https://terabank.ge/robots.txt)
- **Pasha Bank (pashabank.ge)**: robots.txt returned HTTP 403 with a Cloudflare "Just a moment..." challenge. Not checked.
- **ProCredit Bank (procreditbank.ge)**: robots.txt returned HTTP 403 "Access Denied". Not checked.

### Inferences
- A Disallow rule is not in play for offer pages at Credo, Liberty, BOG. For TBC and VTB there are no rules to read at all.
- BOG's file is the only one among the five that mentions automated clients explicitly (AI training crawlers rate-limited; Bytespider blocked; "user-triggered AI fetchers" named in comments).

### Gaps
- TBC: a real robots.txt could exist at a different path or be served only to certain clients. Not found.
- VTB: certificate error on WebFetch; sitemap not found.
- Pasha, ProCredit: not checked (403).

## 2. Terms of use / legal notice / copyright wording

### Takeaway
TBC and Liberty have dedicated website terms with explicit copyright and reuse clauses. TBC: commercial copying needs prior written consent, and logos need consent. Liberty: reproduction is prohibited unless the rights holder consents, with personal-use and quotation carve-outs. For BOG, Credo and VTB I found no website-terms page that covers copyright or reuse. None of the pages I read contains an explicit clause naming scraping, bots or crawlers.

### Cited Findings

#### TBC Bank (English page read in a browser rendering; Georgian version not read)
Page: "Terms and Conditions | TBC Bank", https://tbcbank.ge/en/terms-and-conditions (footer link "Terms and Conditions"). Quotes are verbatim English from the page.
- Section "Liability and Use of the Website": "The information provided on this website is intended solely for users' personal use. You are obligated not to distribute, transfer, copy, or reproduce any information, structure, images, and/or design of the website for commercial purposes without the Bank's prior written consent. Prior written consent is not required if the information or content of the website is used for personal or educational purposes."
- Same section, on access: "The User is strictly prohibited from any unauthorized use of this website or the information and electronic data contained herein, as well as from any unauthorized access to the electronic system." Also: the Bank "reserves the right to terminate, without prior notice, the User's access to the website".
- Section "Intellectual Property": "The Bank's copyright fully applies to this website and to all content published on it (including products and services), as well as to its structure and design. Exclusive rights also extend to any intellectual property objects created and registered by the Bank, including but not limited to its trademarks."
- Same section, logos: "No person may use, without the Bank's prior written consent, any information or content published on the Bank's website, including but not limited to the Bank's logo, images, patents, graphics, pictograms, trademarks, visual media, design elements, or any other form of intellectual property."
- Same section: "The publication of intellectual property on the website does not constitute the granting of any license or right of use to the user. Unless otherwise specified by these Terms or by an agreement between the Parties, any reproduction, display, distribution, or dissemination of the website's content, in whole or in part, by any means or in any form, is strictly prohibited. The use of information published on the website is permitted solely for personal, non-commercial purposes, and only with proper attribution to the holder of the copyright or intellectual property rights."
- Same section, third-party marks: "Information published on the Bank's website regarding third parties (including logos, names, or trademarks) may constitute intellectual property owned exclusively by those third parties."
- Section "Information About Third Parties": "Any information on this website regarding third parties or partner companies is provided solely for the purpose of informing users." Also: "The Bank shall not be responsible for the content, use, or availability of third-party websites. Notwithstanding the foregoing, the Bank shall retain responsibility for information disseminated by its partner companies (including "credit intermediaries") where such responsibility is imposed on the Bank by applicable law."
- Section "Liability...": "The terms and conditions related to financial instruments and/or any other services are provided for informational purposes only. Such information does not constitute an offer, invitation, or solicitation by the Bank..." (except where expressly presented as a public offer).
- Deep linking: the TBC terms contain no clause on linking to TBC pages (only on links to third-party sites). No clause on bots, scraping or crawlers found.
- Contact (end of page): "For any questions, recommendations, or claims related to these terms and conditions or the information provided on this website, please contact us at: Address: 7 Marjanishvili Street, Tbilisi, Georgia; Email: info@tbcbank.ge; Phone: (+995 32) 27 27 27".
— [TBC Terms and Conditions](https://tbcbank.ge/en/terms-and-conditions)

#### Liberty Bank (Georgian original read from raw HTML; translations are mine, marked "my translation")
Page: "ვებ გვერდის მოხმარების პირობები" (Web Site Terms of Use), https://libertybank.ge/ka/samartlebrivi-inpormatsia/veb-gverdis-mokhmarebis-pirobebi (footer link "Terms of use"). Footer text elsewhere: "© COPYRIGHT LIBERTY 2021" (summary-tool quote).
- Clause 5.1 (heading "V საავტორო უფლება და სავაჭრო ნიშნები", copyright and trademarks), Georgian: "ლიბერთი ბანკი და მესამე პირები, თუ ეს პირდაპირ არის მითითებული, ინარჩუნებენ საკუთრების უფლებას, საავტორო უფლებას © და საიტთან დაკავშირებულ ყველა არაქონებრივ უფლებას. აკრძალულია ამ ვებგვერდის შემცველობის, მთლიანად ან ნაწილობრივ, გამოქვეყნება, რეპროდუქცია, გადაცემა ან შენახვა, გარდა იმ შემთხვევისა, თუ საკუთრების უფლების, საავტორო უფლების ან სხვა არაქონებრივი უფლების მფლობელმა მისცა თანხმობა შესაბამის ქმედებაზე. აკრძალვა არ ეხება კომპიუტერში შენახვას ან ამობეჭდვას მხოლოდ პირადი გამოყენებისთვის. დასაშვებია ვებგვერდის შემცველობის ციტირება მოქმედი კანონმდებლობის შესაბამისად. ციტირების შემთხვევაში აუცილებელია წყაროს მითითება. ვებგვერდზე არსებული სავაჭრო ნიშნები და ლოგოები შეიძლება იქნას რეპროდუცირებული, გამოქვეყნებული ან გავრცელებული უფლების მფლობელის წინასწარი წერილობითი თანხმობის გარეშეც თუ ეს დასაშვებია მოქმედი კანონმდებლობით."
  - My translation: "Liberty Bank and third parties, if expressly indicated, retain ownership, copyright (c) and all non-property rights related to the site. Publication, reproduction, transmission or storage of this website's content, in whole or in part, is prohibited, except where the holder of the ownership, copyright or other non-property right has consented to the relevant action. The prohibition does not apply to saving on a computer or printing for personal use only. Quoting the website content is permitted in accordance with applicable law. When quoting, citing the source is mandatory. Trademarks and logos on the website may be reproduced, published or distributed even without the rights holder's prior written consent, if this is permitted by applicable law."
- Clause 2.4, Georgian: "ამასთანავე თქვენ გეკრძალებათ ჩვენი სისტემების ან ამ ვებგვერდის ყოველგვარი არაუფლებამოსილი გამოყენება, რაშიც შეუზღუდავად შედის ჩვენ სისტემებში არაუფლებამოსილი შესვლა, პაროლის არასათანადო გამოყენება ან ვებგვერდზე განთავსებული ნებისმიერი ინფორმაციის არასათანადო გამოყენება." My translation: "You are also prohibited from any unauthorized use of our systems or this website, including without limitation unauthorized access to our systems, improper use of a password, or improper use of any information posted on the website."
- Clause 2.7, Georgian (first sentence): "ამ ვებგვერდით სარგებლობა შეიძლება დაექვემდებაროს მონიტორინგს, თვალყურისდევნებას და ჩაწერას." My translation: "Use of this website may be subject to monitoring, tracking and recording."
- Clause 7.1 (heading "სხვა საიტებთან დამაკავშირებელი ბმულები (ლინკს)", links to other sites): concerns links the bank offers to third-party sites; says the bank does not endorse them. It does not address third parties linking to Liberty's site.
- No clause naming scraping, bots, crawlers or robots found (I searched the text for these as well as reading clauses 2, 5, 7). No permission-request contact named in the terms.
- English version of the Liberty site terms: not checked (https://libertybank.ge/en/legal-information/web-page-terms-of-use returned 404; I did not find the correct English URL). A different document, the "User Terms" PDF for the my.libertybank.ge account area (https://accounts.libertybank.ge/files/UA-en.pdf), appeared in search; I did not read it, so it is not checked.
— [Liberty terms of use (ka)](https://libertybank.ge/ka/samartlebrivi-inpormatsia/veb-gverdis-mokhmarebis-pirobebi)

#### Credo Bank
- Footer (summary-tool read of https://credobank.ge/): "მომსახურების პირობები" (terms of service) links to https://credobank.ge/conditions; "მონაცემთა დაცვა" (data protection) links to /data-protection; "ყველა უფლება დაცულია" ("All rights reserved", my translation) is the copyright line.
- https://credobank.ge/conditions is titled "საბანკო მომსახურებების პირობები და ტარიფები | კრედო ბანკი" (Banking service terms and tariffs). A summary-tool read found no clauses on website content copying, reuse, IP, trademarks/logos, automated access or linking. This is a banking-services terms page rather than a website-use policy. I did not read the full text myself, and I did not read /data-protection. Status: partially checked.
- No separate website terms/copyright page found.

#### Bank of Georgia
- No website terms of use, legal notice or copyright page found. The footer of https://bankofgeorgia.ge/en/privacy-notice (summary-tool read) lists navigation and contact links only, with no terms/legal link, and a line "2026 Bank of Georgia". The sitemaps (313 ka URLs, 379 en URLs) contain /en/privacy-notice and /en/career-terms but no URL I could identify as website terms.
- Probing guessed URLs (/en/terms-of-use, /en/legal, etc.) returns HTTP 200 with the same SPA shell for every path, so that proves nothing.
- The Playwright browser rendered a blank page for bankofgeorgia.ge (no links, no text), so the live footer was not read in a browser. Status: terms page "not found / not checked", not "does not exist".
- The privacy-notice page names a Data Protection Officer contact (PDP@bog.ge) (summary-tool read). That is for personal data, not content reuse.

#### VTB Georgia
- Footer of https://vtb.ge/ge (raw HTML; the URL redirects to /ge/assets-for-sale): text "ყველა უფლება დაცულია - 2017 VTB" (my translation: "All rights reserved - 2017 VTB"). Footer links: individuals/agreements, business/agreements, about-the-bank, financial-reporting, public-information, bank-details, ethics (code of corporate ethics). No website terms of use or legal notice link found in the footer.
- Terms of use pages not found. English path https://vtb.ge/en returned 404 (not necessarily the English version's location).

#### Other banks (extra)
- **ProCredit Bank (procreditbank.ge/en/node/201, "Terms of use")**: read via WebFetch summary tool (it said quotes limited), which gave these short excerpts: "JSC ProCredit Bank reserves all rights in or deriving from the website."; viewing and downloading permitted "exclusively for non-commercial information purposes, and for personal use."; prohibits "the amendment, reproduction, translation and storage on other media."; "Third parties are prohibited from using such trademarks."; no clause on bots/scraping. Search-result snippet for the same page matches. Treat as summary-tool quotes. — [procreditbank.ge/en/node/201](https://procreditbank.ge/en/node/201)
- **Pasha Bank (pashabank.ge/en/legal-notice)**: direct fetch returned 403. Only a search-result snippet: "This entire website is governed by the Georgian and international legislation on copyright, trademark and intellectual property in general. The contents displayed on this website are of the exclusive property of the Bank." Not fetched from the source page; treat as secondary. — [pashabank.ge/en/legal-notice](https://pashabank.ge/en/legal-notice)
- **Basis Bank, Terabank website terms**: not checked.
- **TBC Bank Group PLC (tbcbankgroup.com/terms-and-conditions)**: separate group-level site; fetch returned only the title "TBC Group". Not checked.

### Inferences
- Of the banks read directly, only TBC addresses commercial use and logos with a consent requirement, and only Liberty addresses reproduction with carve-outs for personal use and quotation with source.
- Liberty's 5.1 wording on logos is unusual: it says trademarks and logos may be reproduced without prior written consent "if this is permitted by applicable law". The reader should take this as a conditional statement referring to the law, not as a licence.
- No bank terms I read describe scraping or automated access by name. TBC and Liberty both contain general "unauthorized use/access" prohibitions.

### Gaps
- BOG, Credo, VTB website-use terms: not found or not fully read (see above).
- English text of Liberty terms; Georgian text of TBC terms: not read.
- Whether offer pages carry their own per-offer terms (TBC says specific products "may be governed by special terms and conditions and/or separate agreements"): not checked page by page.

## 3. Do sites say offer information may be shared by third parties, or invite partners/affiliates?

### Takeaway
No page I read says third parties may republish offer information. Several sites run partner programmes where merchants are the partners (offer sources), and TBC offers API/website-widget integrations for businesses. I did not find an affiliate programme for publishers/aggregators.

### Cited Findings
- TBC: Business page "API Services" lists "Business Integrations", "E-commerce", "Open Banking", "TBC ID", "Online Installments", "Exchange Rates" ("Access live exchange rates from TBC and the National Bank of Georgia.") and "Mortgage Calculator" ("Add a mortgage calculation tool to your website."), with a "For Developers" link ("Explore API service documentation."). These are products for businesses; I did not see an offers/promotions API listed. The documentation target URL was not opened. — [TBC API Services](https://tbcbank.ge/en/business/API-services)
- TBC terms: "Any information on this website regarding third parties or partner companies is provided solely for the purpose of informing users." and the Bank "shall retain responsibility for information disseminated by its partner companies (including 'credit intermediaries')". This refers to partners disseminating information, and does not describe a syndication of offers. — [TBC terms](https://tbcbank.ge/en/terms-and-conditions)
- BOG: sitemaps list partner pages (e.g. https://bankofgeorgia.ge/en/retail/cards/credit-cards/partners, /en/retail/baratebi/plus-card/partners, /en/sCool-card/scool-partners, /en/retail/loans/developers) and an "offers-hub" (https://bankofgeorgia.ge/en/offers-hub/main, /catalog, /bnpl-catalog). Page contents were not read. — [BOG English sitemap](https://bankofgeorgia.ge/sitemap-en.xml)
- Credo: sitemap lists /promotions/kera-partnership-offer, /promotions/auto-loan-partner-offer, /promotions/partner-stories-offer, /developer-projects/... Page contents not read. The footer has no partner/API link (summary-tool read). — [Credo sitemap](https://credobank.ge/sitemap.xml)
- Liberty: sitemap lists /ka/produqtebi/chemtvis/liberty-partners. Content not read. — [Liberty sitemap](https://libertybank.ge/_cmssitemap)
- VTB: no partner/affiliate page found in footer.

### Inferences
- The partner pages found look like merchant partner lists for card offers, but I did not open them, so this is unverified.

### Gaps
- Content of every partner/offers page: not read.
- No affiliate/publisher programme page found at any bank, but my search was limited to footers, sitemap URL patterns and TBC's API page.

## 4. Process to request permission for reuse; partner/press/developer contact

### Takeaway
Only TBC's terms name a contact for terms-related questions and a consent route ("prior written consent" of the Bank). TBC also has a developer documentation entry point. Others: media pages exist; permission process not found.

### Cited Findings
- TBC: consent is "prior written consent" of the Bank; contact block in terms: info@tbcbank.ge, (+995 32) 27 27 27, 7 Marjanishvili Street, Tbilisi. The terms do not describe a formal permission form or procedure. — [TBC terms](https://tbcbank.ge/en/terms-and-conditions)
- TBC: "For Developers" link on the API Services page (target not opened). — [TBC API Services](https://tbcbank.ge/en/business/API-services)
- Liberty: the terms refer to the rights holder's consent but name no contact. — [Liberty terms](https://libertybank.ge/ka/samartlebrivi-inpormatsia/veb-gverdis-mokhmarebis-pirobebi)
- BOG: media centre URL in sitemap, https://bankofgeorgia.ge/en/about/mediacenter (not opened). Data protection contact PDP@bog.ge (privacy only).
- Credo: footer lists "მედია" (Media) at /media-and-blog; general contact Info@credo.ge (summary-tool read of footer). No permission process found.
- VTB: no press/permission contact found.

### Gaps
- Press/media contact details at BOG, Credo, Liberty, VTB: not opened.
- Developer portals (TBC and others): not opened.

## Summary of unchecked / weak items
- Not checked: Pasha and ProCredit robots.txt (403); Basis and Terabank website terms; TBC Group PLC site; Liberty English terms; TBC Georgian terms; BOG live footer (browser rendered blank); VTB certificate error on WebFetch.
- Summary-tool quotes (lower reliability): Credo, BOG privacy footer, Liberty footer copyright, ProCredit excerpts.
