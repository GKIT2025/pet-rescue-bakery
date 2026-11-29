import { chromium } from "playwright";

const LEVELS = [
  ["share-4", "4 ÷ 2 = 2", ""],
  ["share-6", "6 ÷ 2 = 3", ""],
  ["share-9", "9 ÷ 3 = 3", ""],
  ["left-7", "7 ÷ 3 = 2 R 1", ""],
  ["smash-10", "10 ÷ 2 = 5", ""],
  ["live-24", "24 ÷ 2 = 12", ""],
  ["live-52", "52 ÷ 4 = 13", ""],
  ["live-29", "29 ÷ 4 = 7 R 1", ""],
  ["boss-36", "36 ÷ 3 = 12", "2"],
] as const;

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
page.on("pageerror", (error) => console.log("PAGE", error.message));
await page.addInitScript(() => {
  if (!sessionStorage.getItem("trail-ready")) {
    localStorage.removeItem("pet-rescue-bakery-save-v2");
    sessionStorage.setItem("trail-ready", "1");
  }
});
await page.goto("http://127.0.0.1:43123/", { waitUntil: "networkidle" });

async function playLevel(id: string, equation: string, digit: string) {
  await page.locator(`[data-level="${id}"]`).waitFor();
  if (id === "share-4") {
    await page.locator(".tr-pile [data-item]").first().dragTo(page.locator("[data-plate='0']"));
  }
  let guard = 0;
  while ((await page.locator("[data-win]").count()) === 0) {
    if (guard++ > 80) throw new Error(`stuck on ${id}`);
    if (digit && (await page.locator("[data-digit]").count()) > 0) {
      await page.locator(`[data-digit="${digit}"]`).click();
      break;
    }
    const crate = page.locator(".tr-pile [data-kind='crate']");
    if ((await crate.count()) > 0) await crate.first().click();
    else await page.locator("[data-toss]").click();
    await page.waitForTimeout(20);
  }
  const shown = (await page.locator("[data-equation]").innerText()).replace(/\s+/g, " ");
  if (shown !== equation) throw new Error(`${id}: ${shown} != ${equation}`);
  console.log("won", id, shown);
  await page.screenshot({ path: `/opt/cursor/artifacts/level-${id}.png`, fullPage: true });
  await page.locator("[data-next]").click();
}

const failures: string[] = [];
try {
  await page.locator("[data-level='share-4']").waitFor();
  await page.locator("[data-back]").click();
  await page.locator("[data-map-level='share-4']").waitFor();
  console.log("back returns to the map");
  await page.screenshot({ path: "/opt/cursor/artifacts/map.png", fullPage: true });
  await page.locator("[data-map-level='share-4']").click({ force: true });
  for (let index = 0; index < LEVELS.length; index++) {
    const [id, equation, digit] = LEVELS[index];
    await playLevel(id, equation, digit);
    if (index < LEVELS.length - 1) {
      await page.locator(`[data-map-level="${LEVELS[index + 1][0]}"]`).click({ force: true });
    }
  }
  await page.locator("[data-map-level='boss-36']").waitFor();
  const stars = await page.locator(".tr-node").nth(0).locator(".node-stars i.on").count();
  if (stars < 1) throw new Error("map did not keep stars");
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("[data-map-level='share-4']").waitFor();
  console.log("stars survived reload");
} catch (error) {
  failures.push(error instanceof Error ? error.stack ?? error.message : String(error));
  await page.screenshot({ path: "/opt/cursor/artifacts/trail-fail.png", fullPage: true }).catch(() => {});
}
await browser.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("TRAIL FLOW OK");
