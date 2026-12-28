import { expect, test as base, type Page } from "@playwright/test";

export const API = "http://127.0.0.1:4000";

/** Two sample cards that exist in the seeded data. */
export const SAMPLE_CARDS = [
  "sample-bank-1-sample-premium",
  "sample-bank-2-sample-premium",
];

type Seed = { language?: "en" | "ka"; theme?: "light" | "dark"; cards?: string[] | null };

/**
 * Puts the phone's saved state in place BEFORE the app starts, once per browser context (a reload
 * must keep whatever the app saved since, so the seed marks itself as done). `cards: null` means
 * a brand-new install: nothing saved, so the welcome screen appears.
 */
async function seedStorage(page: Page, seed: Seed) {
  await page.addInitScript((s: Seed) => {
    if (localStorage.getItem("__e2e_seeded")) return;
    localStorage.setItem("__e2e_seeded", "1");
    localStorage.setItem("fasdakleba.language", s.language ?? "en");
    if (s.theme) localStorage.setItem("fasdakleba.theme", s.theme);
    if (s.cards) {
      localStorage.setItem("fasdakleba.cards-asked", "1");
      localStorage.setItem(
        "fasdakleba.my-cards",
        JSON.stringify({ version: 1, cards: s.cards }),
      );
    }
  }, seed);
}

type Fixtures = {
  /** A page whose API answers carry a CORS header (the API deliberately sends none: the phone
   *  app does not need it, and it is not loosened for a browser). Only this test browser adds it. */
  app: Page;
  /** The same, but starting as a returning user with the two sample cards saved. */
  returning: Page;
  /** The same, as a brand-new install. */
  fresh: Page;
};

async function relayApi(page: Page) {
  await page.route(`${API}/**`, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), "access-control-allow-origin": "*" },
    });
  });
}

export const test = base.extend<Fixtures>({
  app: async ({ page }, use) => {
    await relayApi(page);
    await use(page);
  },
  returning: async ({ page }, use) => {
    await relayApi(page);
    await seedStorage(page, { cards: SAMPLE_CARDS });
    await use(page);
  },
  fresh: async ({ page }, use) => {
    await relayApi(page);
    await seedStorage(page, { cards: null });
    await use(page);
  },
});

export { expect };

/** The reminders the development stand-in has "scheduled" (the web preview has no notifications). */
export async function scheduledReminders(
  page: Page,
): Promise<{ id: string; title: string }[]> {
  return page.evaluate(
    () =>
      (
        globalThis as unknown as {
          __fasdakleba_reminders?: () => { id: string; title: string }[];
        }
      ).__fasdakleba_reminders?.() ?? [],
  );
}
