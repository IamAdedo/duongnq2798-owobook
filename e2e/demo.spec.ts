import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Each test is its own visitor: the demo route allows 5 new shops per IP per hour.
test.beforeEach(async ({ page }, info) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${info.workerIndex * 20 + info.repeatEachIndex + (info.title.length % 200)}` });
});

const LINE = "I sell 3 bag rice 45k give Mama Ngozi, she pay 20k, remain go come Friday";

async function openDemo(page: Page) {
  await page.goto("/");
  await page.getByRole("link", { name: "Try the demo shop" }).first().click();
  await expect(page.getByRole("heading", { name: /Tell the book/ })).toBeVisible({ timeout: 20_000 });
}

async function sendLine(page: Page) {
  await page.getByLabel("What happened in the shop").fill(LINE);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByTestId("slip")).toBeVisible();
}

test("demo flow: line → slip → confirm once → owed → WhatsApp reminder", async ({ page }) => {
  await openDemo(page);
  await expect(page.getByText("Example shop · beta · wiped after 24 h.")).toBeVisible();
  await sendLine(page);
  const slip = page.getByTestId("slip");
  await expect(slip).toContainText("₦45,000");
  await expect(slip).toContainText("₦25,000");
  await expect(slip).toContainText("Not saved yet");

  await page.getByTestId("confirm").click();
  const saved = page.getByTestId("slip-saved");
  await expect(saved).toContainText("In the book");
  await expect(page.getByTestId("confirm")).toHaveCount(0);
  await saved.getByRole("button", { name: "Confirm again" }).click();
  await expect(saved).toContainText("Already in the book. Written once.");

  await page.getByRole("link", { name: "Owed" }).click();
  await expect(page.getByRole("heading", { name: "Who dey owe me" })).toBeVisible();
  // ₦25,000 seeded + ₦25,000 just confirmed, written once
  await expect(page.locator(".debt").filter({ hasText: "Mama Ngozi" })).toContainText("₦50,000");
  await page.getByRole("button", { name: "Draft a reminder for Mama Ngozi" }).click();
  const wa = page.getByTestId("reminder").getByRole("link", { name: "Open in WhatsApp" });
  await expect(wa).toHaveAttribute("href", /^https:\/\/wa\.me\/.*Mama%20Ngozi/);
});

test("signature: the slip's Confirm sits in the first phone viewport", async ({ page }) => {
  await openDemo(page);
  await sendLine(page);
  const box = await page.getByTestId("confirm").boundingBox();
  const vh = page.viewportSize()!.height;
  expect(box).not.toBeNull();
  expect(box!.y + box!.height).toBeLessThanOrEqual(vh);
});

test("signature: swiping the slip right files it into the book", async ({ page }) => {
  await openDemo(page);
  await sendLine(page);
  const b = (await page.getByTestId("slip").boundingBox())!;
  const y = b.y + 30;
  await page.mouse.move(b.x + 20, y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(b.x + 20 + i * (b.width * 0.07), y);
  await page.mouse.up();
  await expect(page.getByTestId("slip-saved")).toContainText("In the book");
});

test("reduced motion: Confirm still files the slip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDemo(page);
  await sendLine(page);
  await expect(page.getByTestId("slip")).toContainText("Only your Confirm writes it in the book.");
  await page.getByTestId("confirm").click();
  await expect(page.getByTestId("slip-saved")).toBeVisible();
});

test("summary: tapping Sales lights the lines it was added from", async ({ page }) => {
  await openDemo(page);
  await page.getByRole("link", { name: "Summary" }).click();
  await page.getByRole("button", { name: "This week" }).click();
  await expect(page.getByTestId("lines")).toBeVisible();
  await page.getByRole("button", { name: /^Sales/ }).click();
  const lit = page.locator("[data-lit]");
  const n = await lit.count();
  expect(n).toBeGreaterThan(0);
  await expect(page.getByRole("status").filter({ hasText: "lines from your book" })).toContainText(`${n} line`);
});

for (const path of ["/", "/app", "/app/owed", "/app/summary"]) {
  test(`axe: ${path} has no serious violations`, async ({ page }) => {
    if (path !== "/") await openDemo(page);
    await page.goto(path);
    await page.waitForLoadState("load");
    await page.waitForTimeout(800);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  });
}
