import { expect, scheduledReminders, test } from "./fixtures";

// Why these tests exist: each unit test proves one rule, but a person uses the app in journeys:
// pick cards, read offers, search, save, come back tomorrow. These tests walk the same journeys
// in a real browser against the real API and database, so a broken connection BETWEEN the pieces
// (a route, a saved value, a translation key, a button that no longer does anything) is caught.
// They run against the web preview, so they say nothing about the iPhone itself.

test.describe("first run", () => {
  test("a new install is sent to the welcome screen; choosing a card leads to offers for it", async ({
    fresh: page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/welcome$/);
    await page
      .getByLabel(/^Sample Premium,/)
      .first()
      .click();
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();
    const saved = await page.evaluate(() => localStorage.getItem("fasdakleba.my-cards"));
    expect(JSON.parse(saved ?? "{}").cards).toHaveLength(1);
  });

  test("skipping shows all offers and the question is not asked again", async ({
    fresh: page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Skip for now" }).click();
    await expect(page.getByText(/Showing all offers/)).toBeVisible();
    await page.reload();
    await expect(page).not.toHaveURL(/welcome/);
    await expect(page.getByText(/Showing all offers/)).toBeVisible();
  });
});

test.describe("reading offers", () => {
  test("an offer opens its detail with the source and the verified date, and back returns", async ({
    returning: page,
  }) => {
    await page.goto("/");
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();
    await page
      .getByRole("button", { name: /Open offer details/ })
      .first()
      .click();

    await expect(page).toHaveURL(/\/offer\/[a-z0-9-]+$/);
    // The fact labels exist only on the detail screen. The Offers list stays mounted behind it, so
    // "Last verified" and "Source" also appear there; the detail's own copy is the last in the page.
    await expect(page.getByText("Where", { exact: true })).toBeVisible();
    await expect(page.getByText("Ends", { exact: true })).toBeVisible();
    await expect(page.getByText(/^Last verified /).last()).toBeVisible();
    await expect(page.getByText("Source", { exact: true }).last()).toBeVisible();

    await page.goBack();
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();
  });

  test("an offer that is not available says so and offers a way back", async ({
    returning: page,
  }) => {
    await page.goto("/offer/sample-offer-electronics-expired");
    await expect(page.getByText("This offer is no longer available.")).toBeVisible();
    await page
      .getByRole("button", { name: /back|Back|offers/ })
      .first()
      .click();
    await expect(page.getByText(/Offers for your cards/)).toBeVisible();
  });

  test("an unknown address shows the not-found screen with a way home", async ({
    returning: page,
  }) => {
    await page.goto("/no-such-page");
    await expect(page.getByText("This page does not exist")).toBeVisible();
    await page.getByRole("button", { name: "Go to offers" }).click();
    await expect(page.getByText(/Offers for your cards/)).toBeVisible();
  });
});

test.describe("search and categories", () => {
  test("typing finds matching offers, a category narrows, and nothing found can be cleared", async ({
    returning: page,
  }) => {
    await page.goto("/");
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();

    const field = page.getByRole("textbox", { name: "Search offers" });
    await field.fill("pharm");
    await expect(page.getByText("Found: 1")).toBeVisible();
    await expect(page.getByText("5% cashback at Test Pharmacy 1")).toBeVisible();
    await expect(page.getByText("3% off at Test Supermarket")).toHaveCount(0);

    await field.fill("zzzz");
    await expect(page.getByText(/^Nothing found/)).toBeVisible();
    await page.getByText("Clear search and category").click();
    await expect(field).toHaveValue("");
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();

    await page.getByRole("radio", { name: "Supermarket" }).click();
    await expect(page.getByText("3% off at Test Supermarket")).toBeVisible();
    await expect(page.getByText("5% cashback at Test Pharmacy 1")).toHaveCount(0);
  });

  test("characters that mean something in a URL or in LIKE are searched as plain text", async ({
    returning: page,
  }) => {
    await page.goto("/");
    const field = page.getByRole("textbox", { name: "Search offers" });
    await field.fill("%");
    await expect(page.getByText("5% cashback at Test Pharmacy 1")).toBeVisible(); // title has "5%"
    await field.fill("a&b #1 ' or 1=1 --");
    await expect(page.getByText(/^Nothing found/)).toBeVisible();
  });
});

test.describe("saving offers and reminders", () => {
  test("save an offer, accept reminders, find it in Saved, keep it after reload, then remove it", async ({
    returning: page,
  }) => {
    await page.goto("/");
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();
    expect(await scheduledReminders(page)).toHaveLength(0);

    await page.getByRole("button", { name: "Save offer" }).first().click();
    await expect(page.getByText("Remind me before saved offers end?")).toBeVisible();
    // Nothing is scheduled until the question is answered.
    expect(await scheduledReminders(page)).toHaveLength(0);
    await page.getByRole("button", { name: "Yes, remind me" }).click();
    await expect.poll(async () => (await scheduledReminders(page)).length).toBe(1);
    const [reminder] = await scheduledReminders(page);
    expect(reminder?.title).toMatch(/^Ends (tomorrow|today): /);

    await page.getByRole("tab", { name: "Saved", exact: true }).click();
    await expect(page.getByText("Saved offers: 1")).toBeVisible();

    await page.reload();
    await page.getByRole("tab", { name: "Saved", exact: true }).click();
    await expect(page.getByText("Saved offers: 1")).toBeVisible();
    // The check at app start leaves the schedule as it is.
    expect(await scheduledReminders(page)).toHaveLength(1);

    await page.getByRole("button", { name: "Remove from saved" }).click();
    await expect(page.getByText(/^Nothing saved yet/)).toBeVisible();
    await expect.poll(async () => (await scheduledReminders(page)).length).toBe(0);
  });

  test("answering Not now keeps reminders off and the question is not asked again", async ({
    returning: page,
  }) => {
    await page.goto("/");
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();
    await page.getByRole("button", { name: "Save offer" }).first().click();
    await page.getByRole("button", { name: "Not now" }).click();
    await page.getByRole("button", { name: "Save offer" }).first().click();
    await expect(page.getByText("Remind me before saved offers end?")).toHaveCount(0);
    expect(await scheduledReminders(page)).toHaveLength(0);

    await page.getByRole("tab", { name: "Settings", exact: true }).click();
    await expect(page.getByRole("tab", { name: "Off", exact: true })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("when the phone refuses to store a save, the person is told and nothing is kept", async ({
    returning: page,
  }) => {
    await page.addInitScript(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key === "fasdakleba.saved-offers") throw new Error("storage full");
        return original.call(this, key, value);
      };
    });
    await page.goto("/");
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();
    await page.getByRole("button", { name: "Save offer" }).first().click();
    await expect(page.getByText("Not saved")).toBeVisible();
    // The reminder question is for a save that worked.
    await expect(page.getByText("Remind me before saved offers end?")).toHaveCount(0);
    await page.getByRole("button", { name: "OK" }).click();
    await expect(page.getByRole("button", { name: "Remove from saved" })).toHaveCount(0);
  });
});

test.describe("settings that stay", () => {
  test("language and theme are kept after a reload", async ({ returning: page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Settings", exact: true }).click();
    await page.getByRole("tab", { name: "ქართული" }).click();
    // After the language switch the labels are Georgian: "მუქი" is Dark.
    await page.getByRole("tab", { name: "მუქი", exact: true }).click();
    await page.reload();
    await expect(page.getByRole("tab", { name: "შენახული", exact: true })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("fasdakleba.language"))).toBe(
      "ka",
    );
    expect(await page.evaluate(() => localStorage.getItem("fasdakleba.theme"))).toBe(
      "dark",
    );
  });
});

test.describe("when the server is not reachable", () => {
  test("the list shows a plain error with Try again, and recovers when the server answers", async ({
    returning: page,
  }) => {
    // Registered after the fixture's relay, so it takes over: every API call fails.
    const refuse = (route: { abort: () => Promise<void> }) => route.abort();
    await page.route("http://127.0.0.1:4000/**", refuse);
    await page.goto("/");
    await expect(page.getByText(/Could not load offers/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();

    await page.unroute("http://127.0.0.1:4000/**", refuse);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText(/^Offers for your cards: \d+$/)).toBeVisible();
  });
});
