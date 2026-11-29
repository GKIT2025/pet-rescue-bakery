import { chromium } from "playwright";
import { buildDivision } from "../src/lib/division.ts";

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
const failures: string[] = [];
const check = (cond: unknown, message: string) => {
  if (!cond) failures.push(message);
  else console.log("ok", message);
};

await page.goto("http://127.0.0.1:43123/", { waitUntil: "networkidle" });
await page.getByText("I'm Chef Hoot").waitFor();
await page.screenshot({ path: "/agent/repos/tmp-a898118d0a3815d9/docs/screenshots/13-tutorial.png", fullPage: true });
await page.screenshot({ path: "/opt/cursor/artifacts/13-tutorial.png", fullPage: true });
await page.getByRole("button", { name: "Next" }).click();
await page.getByRole("button", { name: "Next" }).click();
await page.getByRole("button", { name: "Next" }).click();
await page.locator("[data-mode='sharing']").click({ force: true });
await page.getByText("4 cookies, 2 puppies").waitFor();
for (let i = 0; i < 4; i++) {
  await page.locator("[data-basket] [data-cookie]").first().click();
  await page.locator(`[data-plate='${i % 2}']`).click();
}
await page.locator("[data-check-share]").click();
await page.getByRole("button", { name: "Write 24 ÷ 2" }).click();
await page.getByRole("button", { name: "I'm ready" }).click();
const problem = buildDivision(24, 2);
for (const step of problem.steps) {
  await page.waitForSelector(".pad");
  const before = await page.locator("[data-step-index]").getAttribute("data-step-index");
  for (const digit of String(step.answer)) await page.locator(`[data-key="${digit}"]`).click();
  await page.waitForFunction(
    (prev) => document.querySelector("[data-step-index]")?.getAttribute("data-step-index") !== prev,
    before,
  );
}
await page.getByRole("button", { name: "Meet a new friend" }).click();
await page.getByText("Whiskers").waitFor();
check((await page.locator(".equation").innerText()).includes("24 ÷ 2 = 12"), "tutorial ends on 24 ÷ 2 = 12");
await page.screenshot({ path: "/agent/repos/tmp-a898118d0a3815d9/docs/screenshots/14-tutorial-reward.png", fullPage: true });
await page.screenshot({ path: "/opt/cursor/artifacts/14-tutorial-reward.png", fullPage: true });
await page.getByRole("button", { name: "Back to the bakery" }).click();
await page.getByRole("button", { name: "Let's bake" }).click();
check(await page.locator("[data-mode='division']").isVisible(), "tutorial returns home");
await browser.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("TUTORIAL OK");
