import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright";
import { DIGIT_STROKES, lineGuide, sampleStroke } from "../src/lib/digits.ts";
import { buildDivision, writingMarks } from "../src/lib/division.ts";

const BASE = "http://127.0.0.1:43123";
const OUT = "/agent/repos/tmp-a898118d0a3815d9/docs/screenshots";
const ART = "/opt/cursor/artifacts";
mkdirSync(OUT, { recursive: true });
mkdirSync(ART, { recursive: true });

const save = {
  version: 1,
  playerName: "Maya",
  coins: 30,
  stars: 3,
  streak: 2,
  lastPlayDate: "2026-11-29",
  animals: ["biscuit", "whiskers"],
  stickers: ["cupcake"],
  decor: ["flower"],
  level: 1,
  recentMistakes: [],
  solved: { sharing: 0, division: 0, writing: 0, warmup: 0, quiz: 0 },
  tutorialDone: true,
  sound: false,
  practice: true,
  dailyDate: "2026-11-29",
  dailyCount: 1,
  dailyClaimed: false,
  totalSolved: 2,
};

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

async function shot(page: Page, name: string) {
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path, fullPage: true });
  await page.screenshot({ path: `${ART}/${name}.png`, fullPage: true });
  console.log("shot", name);
}

async function boot(page: Page, url: string, data: unknown = save) {
  const external: string[] = [];
  page.on("request", (req) => {
    const u = req.url();
    if (!u.startsWith(BASE) && !u.startsWith("data:") && !u.startsWith("blob:")) external.push(u);
  });
  await page.addInitScript((payload) => {
    if (!sessionStorage.getItem("prb-seeded")) {
      localStorage.setItem("pet-rescue-bakery-save-v1", JSON.stringify(payload));
      sessionStorage.setItem("prb-seeded", "1");
    }
  }, data);
  await page.goto(url, { waitUntil: "networkidle" });
  return external;
}

async function tapKeys(page: Page, answer: string) {
  for (const digit of answer) {
    await page.locator(`[data-key="${digit}"]`).click();
  }
}

async function playDivision(page: Page, dividend: number, divisor: number) {
  const problem = buildDivision(dividend, divisor);
  if (await page.getByRole("button", { name: "I'm ready" }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "I'm ready" }).click();
  }
  for (let i = 0; i < problem.steps.length; i++) {
    const step = problem.steps[i];
    await page.waitForSelector(".pad", { timeout: 6000 });
    const before = await page.locator("[data-step-index]").getAttribute("data-step-index");
    await tapKeys(page, String(step.answer));
    if (step.needsTap) {
      await page.getByRole("button", { name: "Look at both digits" }).click();
    }
    await page.waitForFunction(
      (prev) => document.querySelector("[data-step-index]")?.getAttribute("data-step-index") !== prev,
      before,
      { timeout: 6000 },
    );
  }
  await page.waitForSelector("[data-equation]");
  return problem;
}

async function cellText(page: Page, selector: string) {
  const loc = page.locator(selector);
  if ((await loc.count()) === 0) return null;
  return (await loc.first().innerText()).replace(/\s+/g, "");
}

async function traceMark(page: Page, expected: string) {
  const before = await page.locator("[data-prompt], [data-equation]").first().innerText();
  const strokes = (expected === "line" ? [lineGuide()] : DIGIT_STROKES[expected].map((stroke) => sampleStroke(stroke, 4))).map((stroke) =>
    stroke.map((point) => ({ x: point.x, y: point.y })),
  );
  await page.locator("[data-chalk]").evaluate((canvas, drawn) => {
    const rect = canvas.getBoundingClientRect();
    const fire = (type: string, x: number, y: number) => {
      canvas.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          clientX: rect.left + (x / 100) * rect.width,
          clientY: rect.top + (y / 100) * rect.height,
          pointerId: 1,
          pointerType: "pen",
          isPrimary: true,
          buttons: type === "pointerup" ? 0 : 1,
        }),
      );
    };
    for (const stroke of drawn) {
      fire("pointerdown", stroke[0].x, stroke[0].y);
      for (const point of stroke) fire("pointermove", point.x, point.y);
      fire("pointerup", stroke[stroke.length - 1].x, stroke[stroke.length - 1].y);
    }
  }, strokes);
  const advanced = await page
    .waitForFunction((prompt) => {
      const el = document.querySelector("[data-prompt], [data-equation]");
      return !!el && el.textContent !== prompt;
    }, before, { timeout: 1500 })
    .then(() => true)
    .catch(() => false);
  if (!advanced && (await page.locator("[data-chalk-done]").count())) {
    await page.locator("[data-chalk-done]").click();
  }
}

function answerFromPrompt(text: string): string {
  const mul = text.match(/(\d+)\s*×\s*(\d+)/);
  if (mul) return String(Number(mul[1]) * Number(mul[2]));
  const sub = text.match(/(\d+)\s*[−-]\s*(\d+)/);
  if (sub) return String(Number(sub[1]) - Number(sub[2]));
  const share = text.match(/(\d+) cookies, (\d+) puppies/);
  if (share) return String(Math.floor(Number(share[1]) / Number(share[2])));
  const left = text.match(/(\d+) cookies shared fairly with (\d+)/);
  if (left) return String(Number(left[1]) % Number(left[2]));
  const ate = text.match(/(\d+) cookies\. Puppies ate (\d+)/);
  if (ate) return String(Number(ate[1]) - Number(ate[2]));
  throw new Error(`No answer in prompt: ${text}`);
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const page = await context.newPage();
const failures: string[] = [];
function check(cond: unknown, message: string) {
  if (!cond) failures.push(message);
  else console.log("ok", message);
}

try {
  const external = await boot(page, BASE + "/");
  await page.waitForSelector("[data-mode='sharing']");
  check(external.length === 0, `no network calls on launch (${external.join(", ") || "none"})`);
  await shot(page, "01-home");

  await page.getByRole("button", { name: /Maya's Bakery/ }).click();
  await page.locator("input").fill("Lia");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.reload({ waitUntil: "networkidle" });
  check(await page.getByRole("button", { name: /Lia's Bakery/ }).isVisible(), "name saved after reload");
  await page.getByRole("button", { name: /Lia's Bakery/ }).click();
  await page.locator("input").fill("Maya");
  await page.getByRole("button", { name: "Save", exact: true }).click();

  await page.locator("[data-mode='sharing']").click();
  await page.waitForSelector("[data-cookie]");
  await shot(page, "02-sharing");
  const total = await page.locator("[data-basket] [data-cookie]").count();
  for (let i = 0; i < total; i++) {
    await page.locator("[data-basket] [data-cookie]").first().click();
    await page.locator("[data-plate='0']").click();
  }
  await page.locator("[data-check-share]").click();
  const unfair = await page.locator("[data-share-status]").innerText();
  check(/same number|Not fair/i.test(unfair), `uneven plates make a gentle hint (${unfair})`);
  while ((await page.locator("[data-plate='0'] .crumb").count()) > total / 2) {
    await page.locator("[data-plate='0'] .crumb").first().click();
    await page.locator("[data-plate='1']").click();
  }
  await page.locator("[data-check-share]").click();
  await page.waitForSelector("[data-equation]");
  check((await page.locator("[data-equation]").getAttribute("data-equation")) === "6 ÷ 2 = 3", "6 ÷ 2 = 3");
  await shot(page, "03-sharing-fair");

  await page.goto(BASE + "/?tut=off&mode=division&div=24/2", { waitUntil: "networkidle" });
  await page.waitForSelector("[data-divisor-label]");
  await shot(page, "04-division");
  const divisorBox = await page.locator("[data-divisor-label]").boundingBox();
  const digitBox = await page.locator("[data-d='0']").boundingBox();
  check(!!divisorBox && !!digitBox && divisorBox.x < digitBox.x, "divisor sits left of the dividend");
  await playDivision(page, 24, 2);
  check((await cellText(page, "[data-q='0']")) === "1", "24÷2 quotient tens is 1");
  check((await cellText(page, "[data-q='1']")) === "2", "24÷2 quotient ones is 2");
  const qBox = await page.locator("[data-q='0']").boundingBox();
  const dBox = await page.locator("[data-d='0']").boundingBox();
  check(!!qBox && !!dBox && Math.abs(qBox.x - dBox.x) < 6, "quotient digit sits above its dividend digit");
  check((await cellText(page, "[data-row='prod-0'][data-col='0']")) === "2", "first product is under the 2");
  check((await cellText(page, "[data-row='diff-0'][data-col='0']")) === "0", "first difference is 0");
  check((await cellText(page, "[data-row='diff-0'][data-col='1']")) === "4", "brought-down 4 sits beside the 0");
  check((await page.locator("[data-equation]").getAttribute("data-equation")) === "24 ÷ 2 = 12", "equation 24 ÷ 2 = 12");
  await shot(page, "05-division-done");

  await page.goto(BASE + "/?tut=off&mode=division&div=52/4", { waitUntil: "networkidle" });
  await playDivision(page, 52, 4);
  check((await cellText(page, "[data-q='0']")) === "1" && (await cellText(page, "[data-q='1']")) === "3", "52÷4 = 13 aligned");
  check((await page.locator("[data-equation]").innerText()).includes("52 ÷ 4 = 13"), "52 ÷ 4 = 13");

  await page.goto(BASE + "/?tut=off&mode=division&div=75/3", { waitUntil: "networkidle" });
  await playDivision(page, 75, 3);
  check((await cellText(page, "[data-q='0']")) === "2" && (await cellText(page, "[data-q='1']")) === "5", "75÷3 = 25 aligned");

  await page.goto(BASE + "/?tut=off&mode=division&div=29/4", { waitUntil: "networkidle" });
  await playDivision(page, 29, 4);
  check((await cellText(page, "[data-q='0']")) === "", "29÷4 does not write a leading zero");
  check((await cellText(page, "[data-q='1']")) === "7", "7 is above the ones digit");
  check((await page.locator("[data-remainder]").innerText()).includes("1"), "remainder 1 is shown");
  check((await cellText(page, "[data-row='prod-0'][data-col='0']")) === "2", "28 starts in the tens column");
  check((await cellText(page, "[data-row='prod-0'][data-col='1']")) === "8", "28 ends in the ones column");
  await shot(page, "06-remainder");

  await page.goto(BASE + "/?tut=off&mode=writing&div=24/2", { waitUntil: "networkidle" });
  await page.waitForSelector("[data-chalk]");
  await shot(page, "07-writing");
  const marks = writingMarks(buildDivision(24, 2));
  for (const mark of marks) {
    if (await page.locator("[data-equation]").count()) break;
    const before = await page.locator("[data-prompt], [data-equation]").first().innerText();
    await traceMark(page, mark.expected);
    await page.waitForFunction(
      (prev) => {
        const el = document.querySelector("[data-prompt], [data-equation]");
        return !!el && el.textContent !== prev;
      },
      before,
      { timeout: 4000 },
    );
  }
  check((await page.locator("[data-equation]").getAttribute("data-equation")) === "24 ÷ 2 = 12", "chalk 24÷2 finishes as 12");

  await page.goto(BASE + "/?tut=off&mode=warmup", { waitUntil: "networkidle" });
  await shot(page, "08-warmup");
  for (let i = 0; i < 4; i++) {
    await page.waitForSelector(".pad");
    const prompt = await page.locator("[data-prompt]").innerText();
    await tapKeys(page, answerFromPrompt(prompt));
    await page.waitForTimeout(250);
  }
  await page.getByRole("button", { name: "Collect stars" }).click();
  await page.waitForSelector(".reward");
  await shot(page, "09-reward");

  await page.goto(BASE + "/?tut=off&mode=quiz", { waitUntil: "networkidle" });
  await shot(page, "10-quiz");
  for (let i = 0; i < 6; i++) {
    await page.waitForSelector(".pad");
    const mini = page.locator(".mini-problem");
    if (await mini.count()) {
      const dividend = Number(await mini.getAttribute("data-dividend"));
      const divisor = Number(await mini.getAttribute("data-divisor"));
      await tapKeys(page, String(Math.floor(dividend / divisor)));
      if (dividend % divisor !== 0) {
        await page.waitForFunction(() => (document.querySelector("[data-prompt]")?.textContent ?? "").includes("left over"));
        await tapKeys(page, String(dividend % divisor));
      }
    } else {
      const prompt = await page.locator("[data-prompt]").innerText();
      await tapKeys(page, answerFromPrompt(prompt));
    }
    await page.waitForTimeout(200);
  }
  await page.getByRole("button", { name: "See the score" }).click();
  check((await page.locator(".score").innerText()).includes("6 of 6"), "quiz 6 of 6");

  await page.goto(BASE + "/?tut=off", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Check for update" }).click();
  check(await page.getByText("Open the download page now?").isVisible(), "update asks before opening the browser");
  await shot(page, "11-settings");
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open download" }).click();
  const popup = await popupPromise;
  check(
    popup.url().startsWith("https://github.com/gkitpro/pet-rescue-bakery/releases/latest/download/pet-rescue-bakery.apk"),
    "update opens the latest APK link",
  );
  await popup.close();

  await page.getByRole("button", { name: "Home", exact: true }).click().catch(async () => {
    await page.locator(".back").click();
  });
  await page.getByRole("button", { name: "Rescue" }).click();
  await shot(page, "12-shelter");
} catch (error) {
  failures.push(error instanceof Error ? error.stack ?? error.message : String(error));
  await shot(page, "failure").catch(() => {});
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.join("\n---\n"));
  process.exit(1);
}
console.log("PLAYTHROUGH OK");
