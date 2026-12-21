# Georgian law relevant to an app that aggregates bank offers/cashback, personalized by user's bank and card tier

Research date: 2026-12-21. Not legal advice. Method note: matsne.gov.ge pages were read through a fetch tool that returns summaries produced by a small model, with quotes capped in length. Article numbers and short quotes below are therefore "read via summarizer"; they should be re-checked on the matsne page before being relied on. Where I note "verified on matsne" it means the matsne page was fetched and the summary gave that article; it does not mean I read the full article text myself. Items from search snippets or law-firm sites are marked UNVERIFIED (secondary).

## 1. Copyright and Related Rights Law: database right, factual offer data

### Takeaway
Georgia has an EU-style sui generis database right (Art. 54, 15-year term, Art. 57(5)) for producers who show substantial investment. Copyright itself does not cover facts. Whether a handful of offer details copied from bank pages would infringe depends on whether a "significant part" of a bank's database is extracted or re-used; the statute does not expressly say whether single data points are covered, and I found no Georgian case law.

### Cited Findings
- The law is Law of Georgia on Copyright and Related Rights (No. 2112, 22/06/1999); matsne page shows a consolidated version listed as 09/12/2025 but amendment notes only to Law No 266 of 6 Feb 2025 (page internally inconsistent) - [matsne](https://matsne.gov.ge/en/document/view/16198)
- Art. 4(m) defines database: "a systematically or methodically based collection of works and/or other data and materials" - [matsne](https://matsne.gov.ge/en/document/view/16198)
- Art. 54(1): a database producer (database not being a work) who confirms substantial investment has "an exclusive right to prevent an extraction and/or re-use of its total content or of its significant part" - [matsne](https://matsne.gov.ge/en/document/view/16198)
- Art. 54(3) restricts repeated/systematic extraction of insignificant parts that conflicts with normal exploitation; Art. 54(5) says the right applies regardless of whether the contents are protected works (paraphrased by summarizer) - [matsne](https://matsne.gov.ge/en/document/view/16198)
- Art. 57(5): "A database producer's right provided in Article 54 of this Law shall be valid for 15 years from the making of the database." (rest of Art. 57, e.g. renewal on substantial new investment, not read) - [matsne](https://matsne.gov.ge/en/document/view/16198)
- Art. 55(1): producer may not prevent a legitimate user from extracting insignificant parts. Art. 56(a)-(b): extraction of a significant part allowed for personal use of non-electronic databases and for illustration in study/research materials - [matsne](https://matsne.gov.ge/en/document/view/16198)
- Copyright excludes facts: Art. 5(3) "discoveries and facts"; Art. 8(1)(c) excludes "information on facts and events" - [matsne](https://matsne.gov.ge/en/document/view/16198)
- Art. 23 free uses with acknowledgment of author and source: (a) quoting lawfully published works; (d) reproducing works seen/heard while reviewing current events - [matsne](https://matsne.gov.ge/en/document/view/16198)
- Unofficial secondary description places the database right at Art. 54 with 15-year term, but cites differing paragraph numbers between versions - UNVERIFIED secondary: [Wikipedia](https://en.wikipedia.org/wiki/Copyright_law_of_Georgia)

### Inferences
- A bank's promotions page is unlikely to be a "database" with substantial investment in obtaining/verifying contents; a bank's marketing copy and images can still be copyright works (text, photos, banners), so reproducing creatives/banner images is riskier than reproducing facts (merchant name, % cashback, dates).
- Re-keying facts in your own words and layout, and linking to the bank source, is the lower-risk pattern. Automated bulk scraping of an entire offers database is where Art. 54 could bite.

### Gaps
- Rest of Art. 54-57 (remaining paragraphs, renewal) and the second half of the page (chars 100000+ of 194395) were not read.
- No Georgian court decision on the database right found.
- The WIPO Lex entry I saw for the law is current only to Dec 2023 (search snippet); not used.

## 2. Trademark law: using bank names/logos

### Takeaway
Law on Trademarks Art. 7(1)(c) limits the holder's rights where use of the mark is necessary to identify or refer to goods, in good faith (Art. 7(3)). That is the closest Georgian analogue to nominative use. Logos as images are a separate and riskier question; no Sakpatenti guidance or case law found.

### Cited Findings
- Law of Georgia on Trademarks, consolidated version listed 27/10/2026 (published 30/10/2026) - [matsne](https://matsne.gov.ge/en/document/view/11482)
- Art. 6(1): exclusive rights arise on registration. Art. 6(2): holder may prevent third parties using the mark "in the course of trade" (summarizer excerpt; identical/similar marks wording not confirmed here) - [matsne](https://matsne.gov.ge/en/document/view/11482)
- Art. 7(1)(b): holder cannot stop third-party use of descriptive indications (kind, quality, quantity, properties, value, intended purpose, ...). Art. 7(1)(c): cannot stop use of the mark "if it is necessary for the identification of goods or for reference to the goods", "in particular for indicating the intended purpose of the goods" - [matsne](https://matsne.gov.ge/en/document/view/11482)
- Art. 7(3): these limits apply "only if the third party uses the trademark in accordance with the principle of good faith" - [matsne](https://matsne.gov.ge/en/document/view/11482)
- Art. 7(2): no right to prevent use for goods put on the market by the holder or with consent (exhaustion-type), unless goods changed - [matsne](https://matsne.gov.ge/en/document/view/11482)
- Advertising Law Art. 12^1(d): comparative advertising must not "discredit the status, trademarks, trade names" of competitors; (f): must not benefit from a competitor's reputation - [matsne](https://matsne.gov.ge/en/document/view/31840)

### Inferences
- Text-only use of bank names to say "this offer is from Bank X" fits Art. 7(1)(c) reasonably well, as long as it is in good faith and does not suggest affiliation or endorsement.
- Art. 7(1)(c) is phrased around "goods" (and per the summary, intended purpose); whether it covers services and referring to the trader itself is not confirmed. Logos are not covered by that wording clearly. Safer: use names in plain text; use logos only with bank permission or as permitted by a licence.

### Gaps
- Full Art. 6(2) text (identical/similar marks, confusion, well-known marks) not read.
- Sakpatenti guidance and Georgian court cases on comparison-site use of marks: none found (not searched in Georgian).

## 3. Advertising law, comparative/misleading advertising, consumer protection law, outdated offers

### Takeaway
Three overlapping regimes: Law on Advertising (intent-based misleading ad; comparative advertising conditions), Law on Protection of Consumer Rights 2022 (unfair/misleading commercial practices, no intent needed per secondary source), and Law on Competition Art. 11^3 (unfair competition). None has an article specific to stale offers, but showing expired/inaccurate offers as available falls under misleading action/omission rules. An aggregator is likely an "advertising disseminator" and possibly a "trader" depending on whether it is paid by banks.

### Cited Findings
- Law of Georgia on Advertising (No. 1228, 1998), consolidated version shown 25/06/2026-10/12/2026 (a newer version after 10 Dec 2026 may exist; not checked) - [matsne](https://matsne.gov.ge/en/document/view/31840)
- Art. 3(1) advertisement = information intended for an unlimited group of persons; Art. 3(6) misleading advertising: customer/producer/disseminator "intentionally misleads consumers" and "may harm a competitor"; comparative advertising defined (Art. 3, point 6^1) as advertisement that "directly or indirectly refers to a competitor" or its goods/services - [matsne](https://matsne.gov.ge/en/document/view/31840)
- Art. 4(1): advertising must be recognisable as advertising; Art. 4(2): in official language (Georgian) - [matsne](https://matsne.gov.ge/en/document/view/31840)
- Art. 12^1: comparative advertising allowed only if, among others, it compares goods/services for same needs (a), "impartially compares one or more material, essential, verifiable and common features" (b), does not discredit trademarks/trade names (d), does not trade on competitor reputation (f) - [matsne](https://matsne.gov.ge/en/document/view/31840)
- Art. 20: advertising customer liable for content, producers for production, disseminators for time/place/means. Art. 17: municipal executive bodies impose sanctions for violations; Art. 17^1 and 21^1: broadcast advertising is supervised by the Communications Commission - [matsne](https://matsne.gov.ge/en/document/view/31840)
- Art. 2(1): law covers goods/works/services and financial markets (incl. securities); no dedicated article on bank-product advertising found in the summary (securities-specific Art. 11) - [matsne](https://matsne.gov.ge/en/document/view/31840)
- Consumer Rights Protection Law No. 1455-VIIIms-Xmp (29 Mar 2022); consolidated version listed 15/12/2023 (amendment Law No 3938) - [matsne](https://matsne.gov.ge/en/document/view/5420598)
  - Art. 4(h) trader, 4(i) consumer, 4(g) commercial practice ("any action, omission, behaviour, explanation, or commercial communication of a trader")
  - Art. 24(1): "Unfair commercial practices shall be prohibited"; 24(4): misleading or aggressive practice is unfair
  - Art. 25(1)(d): offering at a special price without communicating important information; (f): false statement that goods/services are available; (n): announcing a competition or prize without intention to give; (o): "free" claims where consumer pays extra
  - Art. 26(1): misleading omissions
  - Art. 28-29: enforcement by the Georgian Competition and Consumer Agency
  - Art. 34(1): fine up to 2% of previous year's annual turnover (minimum GEL 600 per summarizer)
- Enforcement examples by the Agency (secondary): illusory prize promise as unfair commercial practice [bm.ge](https://bm.ge/en/news/an-illusory-promise-of-a-giftprize-to-consumers-constitutes-an-unfair-commercial-practice-gcca); hidden mandatory fee [ICPEN](https://icpen.org/news/1450)
- Law-firm view: misleading ad under Advertising Law turns on intent and possible harm to a competitor; consumer law applies a separate standard without intent; "average consumer" test and tolerated exaggeration - UNVERIFIED secondary: [Andersen Georgia](https://ge.andersen.com/misleading-advertising-georgian-law/)
- Note: WIPO-hosted English text of the Advertising Law is older and defines comparative advertising differently; rely on matsne - [WIPO Lex](https://www.wipo.int/wipolex/en/text/481318)

### Inferences
- Showing an offer past its end date, or without key conditions (cap, eligible tiers, merchant exclusions), risks the "misleading omission" and "false availability" provisions if the app counts as a trader/commercial communicator. Practical mitigations (not law): show "last verified" date, expiry date, source link, disclaimer that bank terms prevail.
- If the app ranks or compares offers across banks, Art. 12^1 conditions (objective, verifiable features, no discrediting) become relevant. A neutral listing with the same fields for each bank is closer to the lawful side.
- If banks pay for placement, Art. 4(1) (recognisable as advertising) and e-commerce Art. 5 identification rules apply.

### Gaps
- Whether a non-bank aggregator counts as "trader" under the consumer law, or merely as an advertising disseminator, is not answered by any text or case I found.
- Sections of Advertising Law on specific financial-product ad content (if any) not found; the summary did not show any.
- No Georgian case law on outdated promotions on aggregators found.

## 4. Personal data

### Takeaway
Governing law: Law of Georgia on Personal Data Protection (adopted 14 June 2023, No. 3144-XIms-Xmp, in force 1 March 2024). Supervisor is now the State Audit Office; the December 2025 transfer is verified in an official Parliament news item and in the matsne text (the law names the SAO). The transfer date is given as 2 March 2026 by Parliament and most sources; one search summary found a source saying 1 March, unresolved.

### Cited Findings
- Parliament's news item: the Personal Data Protection Service (and Anti-Corruption Bureau) to be liquidated "as of March 2, 2026", functions delegated to the State Audit Office; draft adopted for third reading 17 Dec 2025 - [Parliament of Georgia](https://parliament.ge/en/media/news/antikoruftsiuli-biuro-da-personalur-monatsemta-datsvis-samsakhuri-2026-tslis-2-marts-gaukmdeba)
- Matsne consolidated text names the State Audit Office as supervisory body (Arts. 22, 28, 29, 39 per summarizer), carries amendments up to Law No 1289 of 17 Dec 2025 (published 23.12.2025); a leftover reference to "the Personal Data Protection Service" remains in Art. 29(9). Matsne lists a 10/06/2026 consolidated version, content not confirmed to reflect it - [matsne](https://www.matsne.gov.ge/en/document/view/5827307)
- DLA Piper: SAO assumed the functions as of 2 March 2026 - UNVERIFIED secondary: [DLA Piper](https://www.dlapiperdataprotection.com/?t=law&c=GE). Other reporting: [1tv.ge](https://1tv.ge/lang/en/news/sao-to-assume-functions-of-personal-data-protection-service-business-ombudsman-to-move-to-economy-ministry/)
- Art. 2(1): applies to processing wholly/partly by automated means within Georgia's territory. Art. 2(2)(a): excludes purely personal/household activity with no economic or professional link - [matsne](https://www.matsne.gov.ge/en/document/view/5827307)
- Art. 3(a) personal data = any information about an identified or identifiable natural person; 3(l) consent = clear, active, informed expression for specific purposes - [matsne](https://www.matsne.gov.ge/en/document/view/5827307)
- Art. 4(1)(c) data minimisation; Art. 5(1) lawful grounds incl. consent (a), contract (b), legitimate interests (i) - [matsne](https://www.matsne.gov.ge/en/document/view/5827307)
- Art. 7(1): a minor aged 16+ may consent alone; under 16 requires parent/legal representative consent - [matsne](https://www.matsne.gov.ge/en/document/view/5827307)
- Art. 28(1): controllers register specified processing information (summarizer wording; I could not confirm what exactly must be registered or exemptions - check the article). Art. 29: breach notice to SAO within 72 hours unless unlikely to cause significant harm. Art. 31: DPIA where high risk. Art. 33: DPO mandatory for public bodies, banks, insurers, telecoms, airlines, airports, medical institutions - [matsne](https://www.matsne.gov.ge/en/document/view/5827307)
- Cross-border: Art. 37(1) transfer allowed if processing requirements met and adequate safeguards in the receiving state; 37(3) transfers on contractual safeguards require SAO permission; Art. 38 SAO assesses adequacy - [matsne](https://www.matsne.gov.ge/en/document/view/5827307)
- Sanctions: administrative offences in Arts. 66-87; Art. 71 direct marketing violations; Art. 77 failure to register under Art. 28; Art. 85 unlawful transfer; Art. 64(2) cap on combined fines GEL 10,000 or GEL 20,000 depending on entity type (summarizer; exact tiers not confirmed) - [matsne](https://www.matsne.gov.ge/en/document/view/5827307)
- Cookies: no cookie-specific provision found. A pre-2023 regulator gap analysis said cookies were not governed and proposed adding rules to the Electronic Communications Law - UNVERIFIED (predates the 2023 law): [Communications Commission gap analysis](https://www.comcom.ge/uploads/other/2/2523.pdf). A third-party summary says non-essential cookies need consent - UNVERIFIED secondary. KPMG guide (secondary): [KPMG](https://kpmg.com/ge/en/home/insights/2023/12/personal-data-guide.html)

### Inferences (scenario: app stores only which banks/card tiers a user holds)
- Card tier plus bank held, linked to an account/email/device ID, is personal data (identifiable person). Not special-category data on its face. It reveals a financial relationship, which is sensitive in practice but is not in the special categories list as summarized (health, biometric, genetic, etc.; full list not reproduced).
- Purely on-device storage with no transmission to you: the app developer likely does not "process" the data as controller in the usual sense, but this is an inference. I found no SAO/PDPS guidance on this. If the app sends it to a server, analytics SDK, or crash reporter, you become controller/processor for it and need a privacy notice, a lawful ground (consent is the simplest), and cross-border transfer compliance if servers or SDK vendors are outside Georgia.
- If you personalise on a server, you could keep identifiers pseudonymous and avoid accounts to reduce exposure; this reduces but does not eliminate scope.
- Children: consent age 16 per Art. 7; app terms should state a minimum age or handle parental consent.
- Whether a small non-bank app falls under the Art. 28 register duty or needs a DPO (Art. 33 lists banks etc., not app developers): not resolved here.

### Gaps
- Exact Art. 28 duty and exemptions; special categories list in full; Art. 37-38 adequacy list (which countries SAO treats as adequate); any SAO guidance since 2 Mar 2026 - not found.
- One search summary said "March 1" for abolition; Parliament says March 2. I did not find the primary law text on the exact entry-into-force clause.
- Whether the 10/06/2026 consolidated version contains further changes: not confirmed.
- Cookie/analytics consent in Georgia: nothing authoritative found.

## 5. Financial sector rules (NBG): marketing/comparison by non-banks, licences

### Takeaway
I found no NBG rule that regulates comparison/aggregator sites or requires a licence or registration merely to display publicly available card offers. NBG consumer-protection rules bind licensed financial institutions (including their advertising), not third-party aggregators, based on the scope descriptions I found. This is an absence of findings in English sources, not proof of absence.

### Cited Findings
- NBG consumer protection regulation (Governor's Decree No. 32/04 of 9 March 2021 per snippet) sets contract form, "requirements for advertising and offers", complaints procedure; binding for commercial banks, microfinance organisations, non-bank depository institutions (credit unions) and lending entities - UNVERIFIED (search snippet, I did not read the regulation): [NBG news](https://nbg.gov.ge/en/media/news/the-national-bank-continues-to-work-to-raise-the-standard-of-consumer-protection-in-the-fi)
- NBG FAQ: a violation of the regulation is not a ground for invalidity of the contract - UNVERIFIED snippet: [NBG FAQ](https://nbg.gov.ge/en/faq/102)
- NBG licensing page covers bank licences; no category for comparison sites seen - [NBG Licensing](https://nbg.gov.ge/en/page/licensing-requirements)
- Open Banking: Rule on Inclusion in Open Banking (Order No. 80/04, 3 May 2023) covers account information and payment initiation services; PSPs registered with NBG participate - [NBG Open Banking Registry](https://nbg.gov.ge/en/page/open-banking-registry)
- Payment services law and PSP registration at NBG: [NBG PSP page](https://nbg.gov.ge/en/page/payment-service-providers-2)

### Inferences
- Showing publicly listed offers without accessing users' bank accounts or initiating payments does not look like a payment service or account information service, so PSP registration or open banking admission likely is not triggered. If you later read the user's transactions to compute cashback (account information), that would trigger the NBG open-banking regime. Both points are inferences.
- Because the NBG regulation covers banks' own advertising, banks may impose accuracy requirements on their own offers; an aggregator that distorts them could cause the bank trouble and prompt takedown requests, which is a commercial rather than legal risk.

### Gaps
- I could not read the text of Decree 32/04 or its 2025 amendments (the 195-04/193-04 PDFs fetched as unreadable binary). The advertising provisions and any mention of third parties are not verified.
- Law on Activities of Commercial Banks, payment services law articles on intermediaries/"financial agent" activity, and any NBG guidance on comparison sites: not read. No evidence either way on whether any "intermediary" licence applies.

## 6. Scraping, unfair competition, terms of use, case law

### Takeaway
Georgia has an unfair-competition chapter in the Law on Competition. I found no Georgian statute or court decision on web scraping, and nothing on enforceability of website terms of use. Treat scraping legality as unsettled/unknown.

### Cited Findings
- Law of Georgia on Competition, Art. 11^3 per summarizer (summarizer gave "Article 113"; the superscript was likely lost - chapter II^1 Unfair Competition): prohibits misleading information about goods/services, discrediting a competitor's business reputation (113(2)(c)), misappropriating a competitor's product form/packaging (113(2)(d)), and "receipt, use or dissemination of scientific-technological, production or trade information... without the consent of their owner" (113(2)(e)). Enforcer: Georgian Competition and Consumer Agency (Art. 4(1)). Last amendment noted: Law No 3754 of 29 Nov 2023 - [matsne](https://matsne.gov.ge/en/document/view/1659450)
- A law-firm article lists similar prohibited unfair conduct - UNVERIFIED secondary: [Grata](https://gratanet.com/publications/antitrust-practices-clearances-unfair-competition-and-enforcement-in-georgia)
- Web search for Georgian scraping cases returned only US material and one unreliable page that confused the US state with the country; nothing usable.

### Inferences
- Provision (e) (using another's trade information without consent) could be argued by a bank against scraping if the information is non-public; offers published publicly for consumers are weak candidates for "trade information" held confidential, but that is my reading and untested.
- Contract-based restrictions (website terms) would fall under general Civil Code contract law; I did not research Civil Code provisions.

### Gaps
- No Georgian case law found on scraping, database right, unfair competition by aggregators, or browsewrap terms; searches were in English only; Georgian-language court databases (e.g., court decisions portal) not searched.

## 7. E-commerce law and company/tax setup

### Takeaway
Law on Electronic Commerce (No. 3110-XIms-Xmp, 13 June 2023) requires provider identification information (Art. 4) and identifiable commercial communications (Art. 5), and offers hosting-type liability limits; it says providing e-commerce services is not subject to licensing (Art. 3(1)). Company/tax: not researched.

### Cited Findings
- Matsne text of the Law on Electronic Commerce, published 30 June 2023; amendment of 29 Nov 2023 noted - [matsne](https://matsne.gov.ge/en/document/view/5825902)
- Art. 1(2): e-commerce = "the provision of commercial services over the internet"; Art. 2(c) service provider = natural/legal person providing commercial services over the internet - [matsne](https://matsne.gov.ge/en/document/view/5825902)
- Art. 3(1): such services "not subject to licensing, obtaining a permit and/or authorisation"; 3(2) excludes activities regulated by licensing law and other legislation - [matsne](https://matsne.gov.ge/en/document/view/5825902)
- Art. 4(1): provider must keep easily accessible: name and legal form, address, contact details, registry ID number, licence/permit details - [matsne](https://matsne.gov.ge/en/document/view/5825902)
- Art. 5(1): commercial communications clearly identifiable, sender identifiable, discounts/offers/gifts conditions easily accessible and understandable - [matsne](https://matsne.gov.ge/en/document/view/5825902)
- Arts. 11-13: mere conduit, caching, hosting liability limits; Art. 14: no general monitoring duty. Enforcer: Georgian Competition and Consumer Agency (Art. 16(1)) - [matsne](https://matsne.gov.ge/en/document/view/5825902)
- KPMG note on the law (secondary): [KPMG Georgia](https://kpmg.com/ge/en/home/insights/2023/07/electronic-commerce.html)

### Inferences
- An app that republishes content it selects and organises is probably a content provider rather than a passive hosting intermediary, so the Art. 13 safe harbour is unlikely to protect the app for its own listings. Inference, no source.
- The app will need an "About/Legal" screen with the entity's name, address, registry ID and contact (Art. 4).

### Gaps
- Company/tax setup (individual entrepreneur vs LLC, small business status, VAT registration): not researched, per brief "only if easy to verify".
- Whether the e-commerce law covers an app that sells nothing and earns only ad/affiliate revenue ("commercial services"): not answered by the text I read.

## Cross-cutting caveats
- Summaries of matsne pages came from a fetch tool that paraphrases; quoted fragments are truncated to about 125 characters. Re-verify article numbers, especially superscript articles (12^1, 11^3), before citing.
- Georgian-language sources (court decisions, Sakpatenti, NBG Georgian pages, Competition Agency decisions) were not searched; absence of case law here reflects English-only searching.
- Not checked: Law on Commercial Banks text, NBG Decree 32/04 text, Civil Code, Criminal Code computer-crime provisions, Georgian Law on Licences and Permits, tax code.
