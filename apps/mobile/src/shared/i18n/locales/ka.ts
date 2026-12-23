import type { en, Translation } from "./en";

// UNVERIFIED wording: written by Claude, not yet read by a native speaker.
// Placeholders such as {{value}} must stay exactly as in en.ts (a test checks this).
export const ka: Translation<typeof en> = {
  home: {
    title: "Fasdakleba",
    hello: "გამარჯობა ტელეფონიდან",
    zodAccepts: "Zod იღებს სწორ ნიმუშს: {{value}}",
    zodRejects: "Zod უარყოფს არასწორ ნიმუშს: {{value}}",
    openGlyphs: "ქართული ტექსტის შემოწმება",
    openOffers: "შეთავაზებები",
    language: "ენა",
    openMyCards: "ჩემი ბარათები",
  },
  api: {
    checking: "API: მოწმდება...",
    reachable: "API: მუშაობს (სერვერის დრო {{time}})",
    failed: "API: შეცდომა - {{message}}",
  },
  errors: {
    timeout: "სერვერმა დროულად ვერ უპასუხა.",
    network: "სერვერთან დაკავშირება ვერ მოხერხდა.",
    http: "სერვერმა შეცდომა დააბრუნა ({{status}}).",
    invalid: "სერვერმა აპლიკაციისთვის გაუგებარი მონაცემები გამოაგზავნა.",
    unknown: "რაღაც არასწორად წავიდა.",
  },
  welcome: {
    title: "კეთილი იყოს თქვენი მობრძანება",
    note: "შეგიძლიათ გამოტოვოთ და ბარათები მოგვიანებით შეცვალოთ.",
    continue: "გაგრძელება",
    skip: "ახლა გამოტოვება",
  },
  myCards: {
    title: "ჩემი ბარათები",
    intro: "აირჩიეთ თქვენი ბარათები. არჩევანი ამ ტელეფონში რჩება.",
    chosen: "არჩეულია: {{count}}",
    loading: "იტვირთება...",
    error: "ბანკების ჩატვირთვა ვერ მოხერხდა. {{message}}",
    retry: "სცადეთ ხელახლა",
    empty: "ბანკები ვერ მოიძებნა.",
    sampleBank: "ნიმუშის ბანკი, არა რეალური",
    saveFailed: "არჩევანის შენახვა ამ ტელეფონში ვერ მოხერხდა. სცადეთ ხელახლა.",
    kind: { debit: "სადებეტო", credit: "საკრედიტო" },
  },
  offers: {
    title: "შეთავაზებები",
    loading: "იტვირთება...",
    empty: "ამჟამად შეთავაზებები არ არის.",
    error: "შეთავაზებების ჩატვირთვა ვერ მოხერხდა. {{message}}",
    retry: "სცადეთ ხელახლა",
    sample: "ნიმუშის მონაცემები, არა რეალური შეთავაზება",
    cashback: "{{value}}% ქეშბექი",
    discount: "{{value}}% ფასდაკლება",
    otherBenefit: "სპეციალური შეთავაზება",
    until: "{{date}}-მდე",
    endUnknown: "დასრულების თარიღი უცნობია",
    verified: "ბოლოს გადამოწმდა {{date}}",
    source: "წყარო",
    showing: "ნაჩვენებია {{shown}} / {{total}}",
    hintAll:
      "ნაჩვენებია ყველა შეთავაზება. აირჩიეთ თქვენი ბარათები, რომ მხოლოდ თქვენთვის შესაფერისი ნახოთ.",
    chooseCards: "ჩემი ბარათების არჩევა",
    yourCards: "შეთავაზებები თქვენი ბარათებისთვის: {{count}}",
    changeCards: "ბარათების შეცვლა",
    emptyForCards: "ამჟამად თქვენი ბარათებისთვის შეთავაზებები არ არის.",
    matched: "თქვენი ბარათისთვის: {{names}}",
  },
};
