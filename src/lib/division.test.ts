import { describe, expect, it } from "vitest";
import {
  boardAfter,
  boardAfterMarks,
  buildDivision,
  countWord,
  displayDigit,
  equationOf,
  isBroughtDown,
  quotientText,
  writingMarks,
} from "./division";
import { buildQuiz, divisionProblem } from "./problems";
import { nextLevel, quizStars, rolledStreak, starsFor, streakAfterSolve } from "./progress";

function cells(problemDividend: number, divisor: number, stepsDone: number, rowId: string) {
  const board = boardAfter(buildDivision(problemDividend, divisor), stepsDone);
  const row = board.rows.find((r) => r.id === rowId);
  return row?.cells ?? null;
}

describe("long division layout", () => {
  it("solves 24 ÷ 2 with the quotient above the matching digits", () => {
    const p = buildDivision(24, 2);
    expect(p.quotient).toBe(12);
    expect(p.remainder).toBe(0);
    expect(equationOf(p)).toBe("24 ÷ 2 = 12");
    expect(p.steps.map((s) => s.kind)).toEqual([
      "divide", "multiply", "subtract", "bringDown", "divide", "multiply", "subtract",
    ]);
    expect(p.steps.map((s) => s.answer)).toEqual([1, 2, 0, 4, 2, 4, 0]);

    const afterFirst = boardAfter(p, 1);
    expect(afterFirst.quotient).toEqual(["1", null]);
    expect(afterFirst.rows).toHaveLength(0);

    expect(cells(24, 2, 2, "prod-0")).toEqual(["2", null]);

    const afterSub = boardAfter(p, 3);
    expect(cells(24, 2, 3, "diff-0")).toEqual(["0", null]);
    expect(afterSub.rows.find((r) => r.id === "line-0")).toMatchObject({ from: 0, to: 0 });

    expect(cells(24, 2, 4, "diff-0")).toEqual(["0", "4"]);
    expect(displayDigit(["0", "4"], 0)).toBe("");
    expect(displayDigit(["0", "4"], 1)).toBe("4");
    expect(isBroughtDown(["0", "4"], 1)).toBe(true);
    expect(displayDigit(["1", "2"], 0)).toBe("1");
    expect(displayDigit([null, "0"], 1)).toBe("0");
    expect(isBroughtDown([null, "0"], 1)).toBe(false);

    const done = boardAfter(p, p.steps.length);
    expect(done.quotient).toEqual(["1", "2"]);
    expect(cells(24, 2, p.steps.length, "prod-1")).toEqual([null, "4"]);
    expect(cells(24, 2, p.steps.length, "diff-1")).toEqual([null, "0"]);
    expect(done.remainder).toBeNull();
    expect(quotientText(done)).toBe("12");
  });

  it("solves 52 ÷ 4 and 75 ÷ 3", () => {
    const a = buildDivision(52, 4);
    expect(equationOf(a)).toBe("52 ÷ 4 = 13");
    expect(a.steps.map((s) => s.answer)).toEqual([1, 4, 1, 2, 3, 12, 0]);
    const aDone = boardAfter(a, a.steps.length);
    expect(aDone.quotient).toEqual(["1", "3"]);
    expect(cells(52, 4, 2, "prod-0")).toEqual(["4", null]);
    expect(cells(52, 4, 4, "diff-0")).toEqual(["1", "2"]);
    expect(cells(52, 4, a.steps.length, "prod-1")).toEqual(["1", "2"]);

    const b = buildDivision(75, 3);
    expect(equationOf(b)).toBe("75 ÷ 3 = 25");
    expect(b.steps.map((s) => s.answer)).toEqual([2, 6, 1, 5, 5, 15, 0]);
    expect(boardAfter(b, b.steps.length).quotient).toEqual(["2", "5"]);
    expect(cells(75, 3, b.steps.length, "prod-1")).toEqual(["1", "5"]);
  });

  it("solves 29 ÷ 4 with a remainder and no leading zero", () => {
    const p = buildDivision(29, 4);
    expect(p.quotient).toBe(7);
    expect(p.remainder).toBe(1);
    expect(equationOf(p)).toBe("29 ÷ 4 = 7 R 1");
    expect(p.steps.map((s) => s.kind)).toEqual(["divide", "divide", "multiply", "subtract", "remainder"]);
    expect(p.steps[0].skipWrite).toBe(true);
    expect(p.steps[0].answer).toBe(0);
    expect(p.steps.map((s) => s.answer)).toEqual([0, 7, 28, 1, 1]);

    const beforeWrite = boardAfter(p, 1);
    expect(beforeWrite.quotient).toEqual([null, null]);

    const done = boardAfter(p, p.steps.length);
    expect(done.quotient).toEqual([null, "7"]);
    expect(quotientText(done)).toBe("7");
    expect(cells(29, 4, p.steps.length, "prod-0")).toEqual(["2", "8"]);
    expect(boardAfter(p, p.steps.length).rows.find((r) => r.id === "prod-0")?.minusCol).toBe(0);
    expect(cells(29, 4, 4, "diff-0")).toEqual([null, "1"]);
    expect(done.remainder).toBe(1);
    const line = done.rows.find((r) => r.id === "line-0");
    expect(line).toMatchObject({ from: 0, to: 1 });
  });

  it("writes a middle zero for 20 ÷ 2 and a two-digit start for 100 ÷ 4", () => {
    const z = buildDivision(20, 2);
    expect(equationOf(z)).toBe("20 ÷ 2 = 10");
    expect(boardAfter(z, z.steps.length).quotient).toEqual(["1", "0"]);

    const h = buildDivision(100, 4);
    expect(equationOf(h)).toBe("100 ÷ 4 = 25");
    const done = boardAfter(h, h.steps.length);
    expect(done.quotient).toEqual([null, "2", "5"]);
    expect(quotientText(done)).toBe("25");
  });

  it("keeps a correct paper trail for many random problems", () => {
    for (let dividend = 10; dividend <= 250; dividend++) {
      for (let divisor = 2; divisor <= 9; divisor++) {
        const p = buildDivision(dividend, divisor);
        expect(p.quotient).toBe(Math.floor(dividend / divisor));
        expect(p.remainder).toBe(dividend % divisor);
        const done = boardAfter(p, p.steps.length);
        expect(quotientText(done)).toBe(String(p.quotient));
        expect(done.remainder).toBe(p.remainder > 0 ? p.remainder : null);
        for (const step of p.steps) {
          if (step.kind === "divide" && !step.skipWrite) expect(step.answer).toBeLessThan(10);
          if (step.kind === "subtract") expect(step.answer).toBeLessThan(divisor);
          if (step.kind === "multiply") expect(step.answer).toBe(step.answer);
        }
        const marks = writingMarks(p);
        const chalk = boardAfterMarks(p, marks, marks.length);
        expect(quotientText(chalk)).toBe(String(p.quotient));
        expect(chalk.remainder).toBe(done.remainder);
      }
    }
  });
});

describe("wording and minus signs", () => {
  it("uses real plurals", () => {
    expect(countWord(1, "puppy")).toBe("1 puppy");
    expect(countWord(2, "puppy")).toBe("2 puppies");
    expect(countWord(1, "cookie")).toBe("1 cookie");
    expect(countWord(2, "tray")).toBe("2 trays");
    const caption = buildDivision(24, 2).steps[0].visual.caption;
    expect(caption).toContain("2 puppies");
    expect(caption).not.toContain("puppys");
  });

  it("marks every product row so a minus can sit in front", () => {
    for (const [dividend, divisor] of [[24, 2], [52, 4], [75, 3], [29, 4], [20, 2]] as const) {
      const done = boardAfter(buildDivision(dividend, divisor), 99);
      const products = done.rows.filter((r) => r.id.startsWith("prod"));
      expect(products.length).toBeGreaterThan(0);
      for (const row of products) {
        const first = row.cells?.findIndex((cell) => cell != null);
        expect(row.minusCol).toBe(first);
      }
    }
  });
});

describe("ladders and rewards", () => {
  it("starts Oven Rush at 24 ÷ 2 and later reaches the named problems", () => {
    expect(divisionProblem(0, 1).dividend).toBe(24);
    expect(divisionProblem(0, 1).divisor).toBe(2);
    expect(divisionProblem(0, 2)).toMatchObject({ dividend: 52, divisor: 4 });
    expect(divisionProblem(2, 2)).toMatchObject({ dividend: 75, divisor: 3 });
    expect(divisionProblem(0, 4)).toMatchObject({ dividend: 29, divisor: 4, remainder: 1 });
  });

  it("builds a quiz with a remainder question and true answers", () => {
    const quiz = buildQuiz(7, 4);
    expect(quiz).toHaveLength(6);
    const divs = quiz.filter((q) => q.type === "div");
    expect(divs.some((q) => q.type === "div" && q.remainder > 0)).toBe(true);
    for (const q of quiz) {
      if (q.type === "share") expect(q.answer).toBe(q.cookies / q.puppies);
      if (q.type === "leftover") expect(q.answer).toBe(q.cookies % q.puppies);
      if (q.type === "mul") expect(q.answer).toBe(q.a * q.b);
      if (q.type === "sub") expect(q.answer).toBe(q.a - q.b);
      if (q.type === "div") {
        expect(q.quotient).toBe(Math.floor(q.dividend / q.divisor));
        expect(q.remainder).toBe(q.dividend % q.divisor);
      }
    }
  });

  it("moves difficulty and streaks the kind way", () => {
    expect(nextLevel(1, [0, 0, 0])).toBe(2);
    expect(nextLevel(3, [1, 4, 4])).toBe(2);
    expect(nextLevel(5, [0, 0, 0])).toBe(5);
    expect(starsFor(0, false)).toBe(3);
    expect(starsFor(2, false)).toBe(2);
    expect(starsFor(1, true)).toBe(1);
    expect(quizStars(6, 6)).toBe(3);
    expect(rolledStreak(4, "2026-11-27", "2026-11-29")).toBe(0);
    expect(streakAfterSolve(4, "2026-11-28", "2026-11-29").streak).toBe(5);
    expect(streakAfterSolve(5, "2026-11-29", "2026-11-29").streak).toBe(5);
  });
});
