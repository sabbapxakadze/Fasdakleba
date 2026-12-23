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
  },
  api: {
    checking: "API: მოწმდება...",
    reachable: "API: მუშაობს (სერვერის დრო {{time}})",
    failed: "API: შეცდომა - {{message}}",
  },
};
