// Loads the landing at three widths, logs failed requests and console errors, saves full-page shots.
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? ".superpowers/shots";
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
for (const width of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: width > 800 ? 900 : 844 }, isMobile: width < 768, hasTouch: width < 768 });
  const page = await ctx.newPage();
  page.on("response", (r) => { if (r.status() >= 400) console.log(width, "HTTP", r.status(), r.url()); });
  page.on("console", (m) => { if (m.type() === "error") console.log(width, "console", m.text().slice(0, 200)); });
  await page.goto(base + "/", { waitUntil: "load" });
  for (let y = 0; y < 12000; y += 700) { await page.mouse.wheel(0, 700); await page.waitForTimeout(120); }
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/landing-${width}.png`, fullPage: true });
  const sx = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(width, "sideways overflow px:", sx);
  await ctx.close();
}
await browser.close();
