import { buildDivision, countWord, type Problem } from "./division";

export interface ShareProblem {
  cookies: number;
  puppies: number;
}

/** Fair shares first, then leftovers. Grows from 6 ÷ 2. */
const SHARING: ShareProblem[] = [
  { cookies: 6, puppies: 2 },
  { cookies: 8, puppies: 2 },
  { cookies: 9, puppies: 3 },
  { cookies: 10, puppies: 2 },
  { cookies: 12, puppies: 3 },
  { cookies: 12, puppies: 4 },
  { cookies: 8, puppies: 4 },
  { cookies: 15, puppies: 3 },
  { cookies: 16, puppies: 4 },
  { cookies: 7, puppies: 2 },
  { cookies: 10, puppies: 3 },
  { cookies: 13, puppies: 4 },
  { cookies: 14, puppies: 3 },
  { cookies: 15, puppies: 4 },
  { cookies: 18, puppies: 3 },
  { cookies: 17, puppies: 5 },
  { cookies: 20, puppies: 4 },
  { cookies: 11, puppies: 2 },
  { cookies: 16, puppies: 5 },
  { cookies: 21, puppies: 3 },
];

const DIVISION: Array<[number, number]>[] = [
  // Level 1: two cycles, no remainder, small facts.
  [[24, 2], [22, 2], [26, 2], [36, 3], [33, 3], [44, 2], [42, 2], [46, 2], [63, 3], [66, 3], [28, 2], [39, 3]],
  // Level 2: a bigger divisor, still exact. Includes 52 ÷ 4 and 75 ÷ 3.
  [[52, 4], [48, 4], [75, 3], [56, 4], [84, 4], [65, 5], [55, 5], [96, 3], [88, 4], [78, 3], [85, 5], [64, 4]],
  // Level 3: remainders, first digit big enough to start.
  [[25, 2], [27, 2], [34, 3], [38, 3], [47, 4], [53, 4], [58, 5], [67, 5], [35, 2], [45, 4], [79, 5], [86, 4]],
  // Level 4: first digit is too small, so she looks at both. Includes 29 ÷ 4.
  [[29, 4], [23, 4], [17, 5], [26, 5], [14, 3], [22, 3], [15, 4], [31, 4], [43, 5], [18, 4], [13, 2], [19, 3]],
  // Level 5: three digits, still friendly.
  [[126, 3], [248, 4], [155, 5], [186, 3], [324, 4], [255, 5], [144, 3], [168, 4], [135, 5], [96, 4], [87, 3], [76, 4]],
];

export function sharingProblem(solved: number, level: number): ShareProblem {
  const start = (level - 1) * 4;
  const index = start + solved;
  return SHARING[Math.min(SHARING.length - 1, Math.max(0, index % SHARING.length))];
}

export function divisionPair(solved: number, level: number): { dividend: number; divisor: number } {
  const pool = DIVISION[Math.min(5, Math.max(1, level)) - 1];
  const [dividend, divisor] = pool[Math.min(pool.length - 1, Math.max(0, solved % pool.length))];
  return { dividend, divisor };
}

export function divisionProblem(solved: number, level: number): Problem {
  const { dividend, divisor } = divisionPair(solved, level);
  return buildDivision(dividend, divisor);
}

export interface Warmup {
  kind: "mul" | "sub";
  a: number;
  b: number;
  answer: number;
  prompt: string;
}

const MUL: Array<[number, number]> = [
  [2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2],
  [3, 5], [4, 4], [4, 5], [5, 3], [5, 4], [5, 5], [6, 2], [6, 3], [6, 4], [7, 2],
  [7, 3], [8, 2], [8, 3], [9, 2], [3, 6], [4, 6], [5, 6], [6, 5], [7, 4], [8, 4],
];

const SUB: Array<[number, number]> = [
  [5, 2], [6, 3], [8, 3], [9, 4], [10, 4], [10, 6], [12, 5], [12, 7], [14, 6], [15, 6],
  [11, 4], [13, 5], [16, 7], [17, 8], [18, 9], [15, 8], [14, 9], [13, 7], [12, 8], [9, 6],
];

export function warmupProblem(solved: number, level: number): Warmup {
  const hard = level >= 3;
  if (solved % 2 === 0) {
    const pool = hard ? MUL : MUL.slice(0, 16);
    const [a, b] = pool[solved % pool.length];
    return { kind: "mul", a, b, answer: a * b, prompt: `${a} × ${b} = ?` };
  }
  const pool = hard ? SUB : SUB.slice(0, 12);
  const [a, b] = pool[solved % pool.length];
  return { kind: "sub", a, b, answer: a - b, prompt: `${a} − ${b} = ?` };
}

export type QuizQuestion =
  | { type: "share"; cookies: number; puppies: number; answer: number; prompt: string }
  | { type: "leftover"; cookies: number; puppies: number; answer: number; prompt: string }
  | { type: "mul"; a: number; b: number; answer: number; prompt: string }
  | { type: "sub"; a: number; b: number; answer: number; prompt: string }
  | { type: "div"; dividend: number; divisor: number; quotient: number; remainder: number; prompt: string };

function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function pick<T>(rand: () => number, list: T[]): T {
  return list[Math.floor(rand() * list.length)];
}

/** Six questions: sharing, a leftover, multiply, subtract, exact division, division with a remainder. */
export function buildQuiz(seed: number, level: number): QuizQuestion[] {
  const rand = rng(seed);
  const sharePool = SHARING.filter((p) => p.cookies % p.puppies === 0);
  const leftPool = SHARING.filter((p) => p.cookies % p.puppies !== 0);
  const share = pick(rand, sharePool);
  const left = pick(rand, leftPool);
  const mulPool = level >= 3 ? MUL : MUL.slice(0, 16);
  const [ma, mb] = pick(rand, mulPool);
  const [sa, sb] = pick(rand, level >= 3 ? SUB : SUB.slice(0, 12));
  const exactPool = [...DIVISION[0], ...DIVISION[Math.min(1, level - 1)]];
  const remPool = level >= 4 ? DIVISION[3] : DIVISION[2];
  const [ed, ev] = pick(rand, exactPool);
  const [rd, rv] = pick(rand, remPool);
  return [
    {
      type: "share",
      cookies: share.cookies,
      puppies: share.puppies,
      answer: share.cookies / share.puppies,
      prompt: `${countWord(share.cookies, "cookie")}, ${countWord(share.puppies, "puppy")}. How many each?`,
    },
    {
      type: "leftover",
      cookies: left.cookies,
      puppies: left.puppies,
      answer: left.cookies % left.puppies,
      prompt: `${countWord(left.cookies, "cookie")} shared fairly with ${countWord(left.puppies, "puppy")}. How many are left over?`,
    },
    { type: "mul", a: ma, b: mb, answer: ma * mb, prompt: `${ma} rows of ${mb} cookies. ${ma} × ${mb} = ?` },
    { type: "sub", a: sa, b: sb, answer: sa - sb, prompt: `${sa} cookies. Puppies ate ${sb}. How many are left?` },
    {
      type: "div",
      dividend: ed,
      divisor: ev,
      quotient: Math.floor(ed / ev),
      remainder: ed % ev,
      prompt: `What is ${ed} ÷ ${ev}?`,
    },
    {
      type: "div",
      dividend: rd,
      divisor: rv,
      quotient: Math.floor(rd / rv),
      remainder: rd % rv,
      prompt: `What is ${rd} ÷ ${rv}?`,
    },
  ];
}
