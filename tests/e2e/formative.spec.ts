import { expect, test } from "@playwright/test";

test("formative bank lists every paper question once, grouped by CBLM, with CBLM checks", async ({ page }) => {
  await page.goto("/cbta/questions");
  await page.getByRole("link", { name: /Formative প্রশ্ন/ }).click();
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(519);
  // the source line of each card lists every paper position, e.g. "Formative 13 Q1 · CBT&A 13 Q1"
  const lines = await cards.locator("[data-refs]").allTextContents();
  const positions = lines.flatMap((line) => line.split(" · "));
  expect(positions.length).toBe(925);
  expect(new Set(positions).size).toBe(925);
  const disputed = cards.filter({ hasText: "Formative 05 (old PDF) Q12" });
  await disputed.locator("summary").click();
  await expect(disputed).toContainText("CBLM যাচাই");
  await expect(disputed).toContainText("halo effect");
  const download = await page.request.get("/formative-study-guide.md");
  expect(download.ok()).toBe(true);
  expect(await download.text()).toContain("Formative 15 (old PDF) / Q25");
});

test("formative MCQ practice gives feedback with the source", async ({ page }) => {
  await page.goto("/cbta/formative/practice/12");
  await page.locator("section button").first().click();
  await expect(page.getByText(/Q\d+$/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /পরের প্রশ্ন|ফলাফল/ })).toBeVisible();
});
