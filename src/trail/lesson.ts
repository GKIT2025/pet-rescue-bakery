import { buildDivision, type MacroStep, type Problem, type StepKind } from "../lib/division";

export type SceneName = "bakery" | "park" | "castle" | "cave";
export type LessonMode = "share" | "group" | "long";
export type Visual = "cookies" | "pizza" | "boxes" | "life";

export interface Lesson {
  id: string;
  mode: LessonMode;
  total: number;
  /** Share: number of pets or kids. Group: size of one group. Long: divisor. */
  by: number;
  unit: string;
  who: string;
  scene: SceneName;
  visual: Visual;
  mapLabel: string;
  why: string;
  formula?: boolean;
  boss?: boolean;
  life?: boolean;
}

export const INTRO = "Divide = share fairly OR make equal groups";

export const PATH: Lesson[] = [
  { id: "formula-6", mode: "share", total: 6, by: 2, unit: "cookie", who: "puppy", scene: "bakery", visual: "cookies", mapLabel: "6 ÷ 2", why: "Help the bakery share cookies fairly with the hungry puppies!", formula: true },
  { id: "share-8", mode: "share", total: 8, by: 2, unit: "cookie", who: "puppy", scene: "bakery", visual: "cookies", mapLabel: "8 ÷ 2", why: "Share the cookies fairly with the puppies." },
  { id: "share-9", mode: "share", total: 9, by: 3, unit: "cookie", who: "puppy", scene: "park", visual: "cookies", mapLabel: "9 ÷ 3", why: "Share the cookies fairly with the puppies." },
  { id: "rem-7", mode: "share", total: 7, by: 2, unit: "cookie", who: "puppy", scene: "park", visual: "cookies", mapLabel: "7 ÷ 2", why: "Share fairly. A leftover cookie goes in the jar." },
  { id: "pizza-8", mode: "share", total: 8, by: 4, unit: "slice", who: "kid", scene: "bakery", visual: "pizza", mapLabel: "8 ÷ 4 pizza", why: "A pizza cut into slices, shared by kids." },
  { id: "pizza-9", mode: "share", total: 9, by: 4, unit: "slice", who: "kid", scene: "bakery", visual: "pizza", mapLabel: "9 ÷ 4 pizza", why: "Share the slices. One slice may be left over." },
  { id: "pack-12", mode: "group", total: 12, by: 3, unit: "cookie", who: "box", scene: "castle", visual: "boxes", mapLabel: "12 ÷ 3 boxes", why: "Pack equal groups. How many boxes do we fill?" },
  { id: "pack-10", mode: "group", total: 10, by: 2, unit: "cookie", who: "box", scene: "castle", visual: "boxes", mapLabel: "10 ÷ 2 boxes", why: "Pack equal groups. How many boxes do we fill?" },
  { id: "long-24", mode: "long", total: 24, by: 2, unit: "cookie", who: "puppy", scene: "castle", visual: "cookies", mapLabel: "24 ÷ 2", why: "Now we write the steps on paper." },
  { id: "long-52", mode: "long", total: 52, by: 4, unit: "cookie", who: "puppy", scene: "castle", visual: "cookies", mapLabel: "52 ÷ 4", why: "A big share. We do one paper step at a time." },
  { id: "long-29", mode: "long", total: 29, by: 4, unit: "cookie", who: "puppy", scene: "cave", visual: "cookies", mapLabel: "29 ÷ 4", why: "Some cookies will not make another full group." },
  { id: "boss-36", mode: "long", total: 36, by: 3, unit: "cookie", who: "puppy", scene: "cave", visual: "cookies", mapLabel: "36 ÷ 3", why: "The dragon wants a fair share too.", boss: true },
];

export const LIFE: Lesson[] = [
  life("candies", "share", 10, 2, "candy", "sister", "10 candies ÷ 2 sisters = 5"),
  life("crayons", "share", 12, 3, "crayon", "kid", "12 crayons ÷ 3 kids = 4"),
  life("stickers", "share", 15, 5, "sticker", "page", "15 stickers ÷ 5 pages = 3"),
  life("teams", "share", 8, 2, "kid", "team", "8 kids ÷ 2 teams = 4"),
  life("cars", "group", 20, 4, "kid", "car", "20 kids, 4 per car = 5 cars"),
  life("toy-cars", "group", 9, 3, "car", "box", "9 toy cars, 3 per box = 3 boxes"),
  life("oranges", "share", 7, 3, "slice", "kid", "7 orange slices ÷ 3 kids = 2 R 1"),
  life("socks", "group", 14, 2, "sock", "pair", "14 socks, 2 per pair = 7 pairs"),
];

function life(id: string, mode: LessonMode, total: number, by: number, unit: string, who: string, mapLabel: string): Lesson {
  return { id, mode, total, by, unit, who, scene: "park", visual: "life", mapLabel, why: "A real-life dividing story.", life: true };
}

export function lessonById(id: string): Lesson {
  const found = [...PATH, ...LIFE].find((lesson) => lesson.id === id);
  if (!found) throw new Error(`Unknown lesson ${id}`);
  return found;
}

export function splitOf(lesson: Lesson): { each: number; rem: number } {
  return { each: Math.floor(lesson.total / lesson.by), rem: lesson.total % lesson.by };
}

const PLURAL: Record<string, string> = {
  puppy: "puppies",
  candy: "candies",
  box: "boxes",
  slice: "slices",
  kid: "kids",
  sister: "sisters",
  crayon: "crayons",
  sticker: "stickers",
  page: "pages",
  team: "teams",
  car: "cars",
  pair: "pairs",
  sock: "socks",
  cookie: "cookies",
};

export function plural(count: number, word: string): string {
  const name = count === 1 ? word : (PLURAL[word] ?? `${word}s`);
  return `${count} ${name}`;
}

export interface Part {
  text: string;
  label: string;
}

export function equationParts(lesson: Lesson, revealed: boolean): Part[] {
  const { each, rem } = splitOf(lesson);
  const sharing = lesson.mode !== "group";
  const parts: Part[] = [
    { text: String(lesson.total), label: `total ${PLURAL[lesson.unit] ?? `${lesson.unit}s`}` },
    { text: "÷", label: sharing ? "share equally" : "equal groups" },
    { text: String(lesson.by), label: sharing ? PLURAL[lesson.who] ?? `${lesson.who}s` : `${lesson.who} size` },
    { text: "=", label: "" },
    { text: revealed ? String(each) : "?", label: sharing ? "each gets" : `number of ${PLURAL[lesson.who] ?? `${lesson.who}s`}` },
  ];
  if (revealed && rem > 0) parts.push({ text: `R ${rem}`, label: "R = left over" });
  return parts;
}

export function checkLine(lesson: Lesson): string {
  const { each, rem } = splitOf(lesson);
  if (rem === 0) return `${lesson.by} × ${each} = ${lesson.total} ✓`;
  return `${lesson.by} × ${each} + ${rem} = ${lesson.total} ✓`;
}

export function spokenLine(lesson: Lesson): string {
  const { each, rem } = splitOf(lesson);
  const base = `${lesson.total} divided by ${lesson.by} equals ${each}`;
  return rem ? `${base}, remainder ${rem}` : base;
}

export function questionLine(lesson: Lesson): string {
  const { rem } = splitOf(lesson);
  if (lesson.mode === "group") {
    return `${plural(lesson.total, lesson.unit)}, ${plural(lesson.by, lesson.unit)} in each ${lesson.who}. How many ${PLURAL[lesson.who] ?? `${lesson.who}s`}?`;
  }
  const ask = lesson.visual === "pizza" ? "slices does each kid get" : `does each ${lesson.who} get`;
  const tail = rem ? " Some may be left over." : "";
  return `${plural(lesson.total, lesson.unit)}, ${plural(lesson.by, lesson.who)}. How many ${ask}?${tail}`;
}

export interface Deal {
  given: number;
  jar: number;
}

export function emptyDeal(): Deal {
  return { given: 0, jar: 0 };
}

export function fairGiven(lesson: Lesson): number {
  const { each } = splitOf(lesson);
  return each * lesson.by;
}

/** How many items pet/box index holds after `given` round-robin deals. */
export function slotCount(given: number, index: number, slots: number): number {
  if (slots <= 0) return 0;
  const base = Math.floor(given / slots);
  return base + (index < given % slots ? 1 : 0);
}

export function shareCounts(lesson: Lesson, deal: Deal): number[] {
  return Array.from({ length: lesson.by }, (_, index) => slotCount(deal.given, index, lesson.by));
}

export function groupView(lesson: Lesson, deal: Deal): { sealed: number; open: number } {
  return { sealed: Math.floor(deal.given / lesson.by), open: deal.given % lesson.by };
}

export function dealDone(lesson: Lesson, deal: Deal): boolean {
  const { rem } = splitOf(lesson);
  return deal.given >= fairGiven(lesson) && deal.jar >= rem;
}

export function giveOne(lesson: Lesson, deal: Deal): Deal {
  if (deal.given < fairGiven(lesson)) return { ...deal, given: deal.given + 1 };
  const { rem } = splitOf(lesson);
  if (deal.jar < rem) return { ...deal, jar: deal.jar + 1 };
  return deal;
}

export type Tracker = "divide" | "multiply" | "subtract" | "bringDown";

export interface PaperAsk {
  title: string;
  button: string;
  choices: number[] | null;
  answer: number | null;
  tracker: Tracker | null;
  stepNo: number;
  stepOf: number;
  stepIndex: number;
}

export function problemFor(lesson: Lesson): Problem {
  return buildDivision(lesson.total, lesson.by);
}

function cycles(steps: MacroStep[]): MacroStep[][] {
  const groups: MacroStep[][] = [];
  let current: MacroStep[] = [];
  for (const step of steps) {
    if (step.kind === "divide" && current.length) {
      groups.push(current);
      current = [];
    }
    current.push(step);
  }
  if (current.length) groups.push(current);
  return groups;
}

function intoNumber(step: MacroStep): string {
  const match = step.prompt.match(/into (\d+)/);
  return match ? match[1] : String(step.answer);
}

export function paperAsks(lesson: Lesson): PaperAsk[] {
  const problem = problemFor(lesson);
  const grouped = cycles(problem.steps);
  const asks: PaperAsk[] = [];
  grouped.forEach((cycle) => {
    cycle.forEach((step, index) => {
      const stepNo = index + 1;
      const stepOf = cycle.length;
      const prefix = `Step ${stepNo} of ${stepOf}: `;
      let title = step.prompt;
      let button = "Check my answer";
      let choices: number[] | null = choicesAround(step.answer);
      let answer: number | null = step.answer;
      if (step.kind === "divide" && step.skipWrite) {
        title = `${prefix}How many ${lesson.by}s fit in ${intoNumber(step)}? ${lesson.by} is bigger, so we do not write a 0.`;
        button = "Use the next digit";
        choices = null;
        answer = null;
      } else if (step.kind === "divide") {
        title = `${prefix}How many ${lesson.by}s fit in ${intoNumber(step)}?`;
      } else if (step.kind === "multiply") {
        title = `${prefix}Multiply ${step.prompt.replace(" = ?", "")} = ?`;
      } else if (step.kind === "subtract") {
        title = `${prefix}Subtract ${step.prompt.replace(" = ?", "")} = ?`;
      } else if (step.kind === "bringDown") {
        title = `${prefix}Bring down the ${step.answer}`;
        button = `Bring down the ${step.answer}`;
        choices = null;
        answer = null;
      } else if (step.kind === "remainder") {
        title = `Not equal! ${plural(step.answer, lesson.unit)} left over → goes in the cookie jar`;
        button = "Put leftover in the cookie jar";
        choices = null;
        answer = null;
      }
      const tracker: Tracker | null = step.kind === "remainder" ? null : (step.kind as StepKind as Tracker);
      asks.push({
        title,
        button,
        choices,
        answer,
        tracker,
        stepNo,
        stepOf,
        stepIndex: problem.steps.indexOf(step),
      });
    });
  });
  return asks;
}

export function choicesAround(answer: number): number[] {
  const options = [answer];
  let hop = 1;
  while (options.length < 3) {
    const up = answer + hop;
    const down = answer - hop;
    if (up <= 12 && !options.includes(up)) options.push(up);
    if (options.length < 3 && down >= 0 && !options.includes(down)) options.push(down);
    hop += 1;
  }
  return options.slice(0, 3);
}

export function longDone(lesson: Lesson, step: number): boolean {
  return step >= problemFor(lesson).steps.length;
}

export function actionLabel(lesson: Lesson, deal: Deal): string {
  const { rem } = splitOf(lesson);
  if (deal.given < fairGiven(lesson)) {
    if (lesson.mode === "group") return `Put 1 ${lesson.unit} in a ${lesson.who}`;
    if (lesson.visual === "pizza") return "Give the next slice to a kid";
    return `Give the next ${lesson.unit} to a ${lesson.who}`;
  }
  if (deal.jar < rem) return "Put leftover in the cookie jar";
  return "Next";
}

export function leftoverNote(lesson: Lesson): string {
  const { rem } = splitOf(lesson);
  return `Not equal! ${plural(rem, lesson.unit)} left over → goes in the cookie jar`;
}

export const TUTORIAL = [
  "This is the question. It tells us the cookies and the puppies.",
  "This is the formula. 6 = total cookies. ÷ = share equally. 2 = friends. ? = each gets.",
  "These are the loose cookies. We share them one at a time.",
  "These are the puppy plates. The number under each puppy will go up.",
  "This button gives the next cookie. Tap it to share.",
];
