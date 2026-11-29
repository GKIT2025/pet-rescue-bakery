import { chromium, type Page } from "playwright";
import { LIFE, PATH, TUTORIAL, paperAsks, splitOf } from "../src/trail/lesson";

const browser = await chromium.launch({ headless: true, executablePath: "/usr/local/bin/google-chrome" });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
page.on("pageerror", (error) => console.log("PAGE", error.message));
await page.addInitScript(() => {
  if (!sessionStorage.getItem("trail-ready")) {
    localStorage.removeItem("pet-rescue-bakery-save-v3");
    sessionStorage.setItem("trail-ready", "1");
  }
});
await page.goto("http://127.0.0.1:43123/", { waitUntil: "networkidle" });

async function play(page: Page, id: string) {
  const lesson = [...PATH, ...LIFE].find((item) => item.id === id)!;
  await page.locator(`[data-level="${id}"]`).waitFor();
  if (lesson.formula) {
    for (let tip = 0; tip < TUTORIAL.length; tip++) await page.locator("[data-action='tip']").click();
  }
  if (lesson.mode === "long") {
    const asks = paperAsks(lesson);
    for (let index = 0; index < asks.length; index++) {
      const ask = asks[index];
      if (lesson.id === "long-52" && index < 4) {
        await page.screenshot({ path: `/opt/cursor/artifacts/step52-${index + 1}.png` });
      }
      if (ask.choices && ask.answer != null) await page.locator(`[data-choice="${ask.answer}"]`).click();
      else await page.locator("[data-action='paper']").click();
    }
  } else {
    const { each, rem } = splitOf(lesson);
    for (let i = 0; i < each * lesson.by; i++) await page.locator("[data-action='deal']").click();
    if (rem) await page.locator("[data-action='jar']").click();
  }
  const shown = (await page.locator("[data-equation]").innerText()).replace(/\s+/g, " ");
  const { each, rem } = splitOf(lesson);
  const expected = rem ? `${lesson.total} ÷ ${lesson.by} = ${each} R ${rem}` : `${lesson.total} ÷ ${lesson.by} = ${each}`;
  if (shown !== expected) throw new Error(`${id}: ${shown} != ${expected}`);
  if (lesson.formula && !(await page.locator(".check").innerText()).includes("2 × 3 = 6")) {
    throw new Error("formula check missing");
  }
  console.log("won", id, shown);
  if (lesson.id === "formula-6") await page.screenshot({ path: "/opt/cursor/artifacts/formula-6-done.png" });
  if (lesson.id === "long-52") await page.screenshot({ path: "/opt/cursor/artifacts/step52-done.png" });
  if (lesson.id === "pack-12") await page.screenshot({ path: "/opt/cursor/artifacts/pack-12.png" });
  if (lesson.id === "pizza-9") await page.screenshot({ path: "/opt/cursor/artifacts/pizza-9.png" });
  if (lesson.id === "rem-7") await page.screenshot({ path: "/opt/cursor/artifacts/rem-7.png" });
  if (lesson.id === "oranges") await page.screenshot({ path: "/opt/cursor/artifacts/life-oranges.png" });
  await page.locator("[data-next]").click();
}

const failures: string[] = [];
try {
  await page.locator("[data-action='intro']").click();
  await page.screenshot({ path: "/opt/cursor/artifacts/map-v22.png" });
  for (const level of PATH) {
    await page.locator(`[data-map-level="${level.id}"]`).click();
    if (level.formula) await page.screenshot({ path: "/opt/cursor/artifacts/tutorial-v22.png" });
    if (level.id === "long-52") await page.screenshot({ path: "/opt/cursor/artifacts/step52-0.png" });
    await play(page, level.id);
  }
  await page.locator("[data-action='life']").click();
  await page.locator("[data-life='oranges']").click();
  await play(page, "oranges");
  await page.locator("[data-life='cars']").click();
  await play(page, "cars");
  console.log("FLOW OK");
} catch (error) {
  failures.push(error instanceof Error ? error.stack ?? error.message : String(error));
  await page.screenshot({ path: "/opt/cursor/artifacts/trail-fail.png" }).catch(() => {});
}
await browser.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
