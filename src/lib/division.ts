/**
 * US long-division, the way it is written on paper:
 * divisor on the LEFT of the bracket, dividend under the bar,
 * each quotient digit ABOVE the digit it belongs to,
 * then the multiply product, a line, the subtraction, and the next digit brought down.
 *
 * Single-digit divisors only (2nd grade). Difference after each correct step is one digit.
 */

export type StepKind = "divide" | "multiply" | "subtract" | "bringDown" | "remainder";

export type Reveal =
  | { op: "q"; col: number; d: string }
  | { op: "prod-start"; row: number; col: number; d: string }
  | { op: "prod-digit"; row: number; col: number; d: string }
  | { op: "line"; row: number; from: number; to: number }
  | { op: "diff"; row: number; col: number; d: string }
  | { op: "bring"; row: number; col: number; d: string }
  | { op: "rem"; value: number }
  | { op: "scratch" };

export interface Target {
  area: "quotient" | "product" | "line" | "diff" | "bring" | "remainder" | "scratch";
  col: number;
}

export interface Visual {
  scene: "trays" | "loose" | "jar" | "groups";
  trays: number;
  loose: number;
  /** Real cookie count when we only draw a sample. */
  count: number;
  puppies: number;
  caption: string;
}

export interface MacroStep {
  kind: StepKind;
  prompt: string;
  hint: string;
  hint2: string;
  success: string;
  answer: number;
  /** A leading zero we think, but do not write in the quotient. */
  skipWrite: boolean;
  /** Pause for a tap so the "we don't write the zero" idea lands. */
  needsTap: boolean;
  reveals: Reveal[];
  targets: Target[];
  visual: Visual;
}

export interface Problem {
  dividend: number;
  divisor: number;
  quotient: number;
  remainder: number;
  digits: string[];
  steps: MacroStep[];
}

export interface BoardRow {
  id: string;
  kind: "digits" | "line";
  cells?: (string | null)[];
  from?: number;
  to?: number;
  /** Column of the first product digit. A minus sign is drawn just to its left. */
  minusCol?: number;
}

export interface Board {
  cols: number;
  quotient: (string | null)[];
  dividend: string[];
  rows: BoardRow[];
  remainder: number | null;
  fresh: string[];
}

export interface WriteMark {
  prompt: string;
  hint: string;
  expected: string;
  scratch: boolean;
  reveal: Reveal;
  target: Target;
}

const PLURAL: Record<string, string> = {
  puppy: "puppies",
};

/** "1 puppy", "2 puppies", "1 tray", "0 cookies". */
export function countWord(n: number, word: string): string {
  const form = n === 1 ? word : (PLURAL[word] ?? `${word}s`);
  return `${n} ${form}`;
}

function visualForDivide(partial: number, divisor: number, firstSingle: boolean): Visual {
  if (partial === 0) {
    return {
      scene: "loose",
      trays: 0,
      loose: 0,
      count: 0,
      puppies: divisor,
      caption: "Nothing is left to share yet. Zero groups fit into zero.",
    };
  }
  if (firstSingle) {
    return {
      scene: "trays",
      trays: partial,
      loose: 0,
      count: partial * 10,
      puppies: divisor,
      caption: `${countWord(partial, "tray")} of 10 cookies. ${countWord(divisor, "puppy")} waiting.`,
    };
  }
  return {
    scene: "loose",
    trays: 0,
    loose: Math.min(partial, 24),
    count: partial,
    puppies: divisor,
    caption: `${countWord(partial, "cookie")} to share with ${countWord(divisor, "puppy")}.`,
  };
}

export function buildDivision(dividend: number, divisor: number): Problem {
  if (!Number.isInteger(dividend) || !Number.isInteger(divisor)) {
    throw new Error("Division needs whole numbers");
  }
  if (dividend < 1 || dividend > 9999) throw new Error("Dividend out of range");
  if (divisor < 2 || divisor > 9) throw new Error("Divisor must be 2 through 9");

  const digits = String(dividend).split("");
  const n = digits.length;
  const steps: MacroStep[] = [];
  let idx = 0;
  let current = 0;
  let started = false;
  let cycle = 0;

  while (idx < n) {
    const digit = digits[idx];
    if (started) {
      const beside = current;
      steps.push({
        kind: "bringDown",
        prompt: `Bring down the ${digit}!`,
        hint: `The next digit in ${dividend} is ${digit}. It slides down beside ${beside}.`,
        hint2: `Touch ${digit}. Watch it drop beside the ${beside}.`,
        success: `${digit} is down beside ${beside}. Now we have ${beside}${digit}.`,
        answer: Number(digit),
        skipWrite: false,
        needsTap: false,
        reveals: [{ op: "bring", row: cycle - 1, col: idx, d: digit }],
        targets: [{ area: "bring", col: idx }],
        visual: {
          scene: "loose",
          trays: 0,
          loose: Math.min(beside * 10 + Number(digit), 24),
          count: beside * 10 + Number(digit),
          puppies: divisor,
          caption: `${beside} left over, and ${digit} more cookies come down.`,
        },
      });
    }

    current = current * 10 + Number(digit);
    const firstSingle = !started && current < 10;

    if (!started && current < divisor && idx < n - 1) {
      steps.push({
        kind: "divide",
        prompt: `How many ${divisor}s fit into ${current}?`,
        hint: `${divisor} is bigger than ${current}. No whole group fits yet, so the answer is 0.`,
        hint2: `We do not write that 0 in front. We will use the next digit too.`,
        success: `0. ${divisor} is bigger than ${current}, so we look at one more digit. We don't write a zero in front.`,
        answer: 0,
        skipWrite: true,
        needsTap: true,
        reveals: [{ op: "scratch" }],
        targets: [{ area: "scratch", col: idx }],
        visual: {
          scene: "trays",
          trays: current,
          loose: 0,
          count: current * 10,
          puppies: divisor,
          caption: `Only ${countWord(current, "tray")} for ${countWord(divisor, "puppy")}. Not enough for one tray each.`,
        },
      });
      idx += 1;
      continue;
    }

    const q = Math.floor(current / divisor);
    const product = q * divisor;
    const diff = current - product;
    const productStr = String(product);
    const startCol = idx - productStr.length + 1;
    if (startCol < 0) throw new Error(`Product ${product} does not fit above column ${idx}`);

    const prodReveals: Reveal[] = [];
    for (let i = 0; i < productStr.length; i++) {
      prodReveals.push(
        i === 0
          ? { op: "prod-start", row: cycle, col: startCol + i, d: productStr[i] }
          : { op: "prod-digit", row: cycle, col: startCol + i, d: productStr[i] },
      );
    }

    const multiples: number[] = [];
    for (let g = 1; g <= q; g++) multiples.push(divisor * g);
    const multipleText =
      multiples.length === 0 ? "0" : multiples.join(", ");

    steps.push({
      kind: "divide",
      prompt: `How many ${divisor}s fit into ${current}?`,
      hint: firstSingle
        ? `Each puppy needs one whole tray before anyone gets a second. How many trays can every puppy have?`
        : `Make groups of ${divisor} cookies. How many groups fit into ${current}?`,
      hint2:
        q === 0
          ? `Nothing is there, so 0 groups.`
          : `Count by ${divisor}s: ${multipleText}. That is ${q} ${q === 1 ? "jump" : "jumps"}, and it does not pass ${current}.`,
      success: `${q}! ${q} × ${divisor} = ${product}, which fits in ${current}.`,
      answer: q,
      skipWrite: false,
      needsTap: false,
      reveals: [{ op: "q", col: idx, d: String(q) }],
      targets: [{ area: "quotient", col: idx }],
      visual: visualForDivide(current, divisor, firstSingle),
    });

    steps.push({
      kind: "multiply",
      prompt: `${q} × ${divisor} = ?`,
      hint: `Picture ${countWord(q, "group")} of ${divisor}.`,
      hint2:
        q === 0
          ? `Zero groups means zero.`
          : `Count ${Array.from({ length: q }, () => String(divisor)).join(" + ")}.`,
      success: `${q} × ${divisor} = ${product}. Write ${product} under ${current}.`,
      answer: product,
      skipWrite: false,
      needsTap: false,
      reveals: prodReveals,
      targets: prodReveals.map((r) => ({ area: "product" as const, col: (r as { col: number }).col })),
      visual: {
        scene: "groups",
        trays: firstSingle ? product : 0,
        loose: firstSingle ? 0 : Math.min(product, 24),
        count: product,
        puppies: divisor,
        caption:
          firstSingle
            ? `${countWord(q, "tray")} for each of ${countWord(divisor, "puppy")} uses ${countWord(product, "tray")}.`
            : `${countWord(q, "cookie")} for each of ${countWord(divisor, "puppy")} uses ${countWord(product, "cookie")}.`,
      },
    });

    steps.push({
      kind: "subtract",
      prompt: `${current} − ${product} = ?`,
      hint: `Start at ${current} and take away ${product}.`,
      hint2: `What is left when ${product} is used up from ${current}?`,
      success: `${current} − ${product} = ${diff}.`,
      answer: diff,
      skipWrite: false,
      needsTap: false,
      reveals: [
        { op: "line", row: cycle, from: startCol, to: idx },
        { op: "diff", row: cycle, col: idx, d: String(diff) },
      ],
      targets: [{ area: "diff", col: idx }],
      visual: {
        scene: firstSingle ? "trays" : "loose",
        trays: firstSingle ? diff : 0,
        loose: firstSingle ? 0 : diff,
        count: diff,
        puppies: divisor,
        caption: `${current} minus ${product} leaves ${diff}.`,
      },
    });

    current = diff;
    started = true;
    cycle += 1;
    idx += 1;
  }

  if (current !== dividend % divisor) {
    throw new Error("Remainder drift");
  }

  if (current > 0) {
    steps.push({
      kind: "remainder",
      prompt: "How many are left over?",
      hint: `${current} is smaller than ${divisor}, so it cannot make another group.`,
      hint2: `That leftover is the remainder. Write R ${current}.`,
      success: `${current} left over. ${dividend} ÷ ${divisor} = ${Math.floor(dividend / divisor)} R ${current}.`,
      answer: current,
      skipWrite: false,
      needsTap: false,
      reveals: [{ op: "rem", value: current }],
      targets: [{ area: "remainder", col: n - 1 }],
      visual: {
        scene: "jar",
        trays: 0,
        loose: current,
        count: current,
        puppies: divisor,
        caption: `${countWord(current, "cookie")} can't make another full group of ${divisor}. They go in the leftover jar.`,
      },
    });
  }

  return {
    dividend,
    divisor,
    quotient: Math.floor(dividend / divisor),
    remainder: dividend % divisor,
    digits,
    steps,
  };
}

export function equationOf(p: Pick<Problem, "dividend" | "divisor" | "quotient" | "remainder">): string {
  return p.remainder
    ? `${p.dividend} ÷ ${p.divisor} = ${p.quotient} R ${p.remainder}`
    : `${p.dividend} ÷ ${p.divisor} = ${p.quotient}`;
}

function apply(board: Board, rev: Reveal) {
  const n = board.cols;
  if (rev.op === "q") {
    board.quotient[rev.col] = rev.d;
    board.fresh.push(`q:${rev.col}`);
  } else if (rev.op === "prod-start") {
    const cells = Array<string | null>(n).fill(null);
    cells[rev.col] = rev.d;
    board.rows.push({ id: `prod-${rev.row}`, kind: "digits", cells, minusCol: rev.col });
    board.fresh.push(`prod-${rev.row}:${rev.col}`);
  } else if (rev.op === "prod-digit") {
    const row = board.rows.find((r) => r.id === `prod-${rev.row}`);
    if (!row?.cells) throw new Error("Missing product row");
    row.cells[rev.col] = rev.d;
    board.fresh.push(`prod-${rev.row}:${rev.col}`);
  } else if (rev.op === "line") {
    board.rows.push({ id: `line-${rev.row}`, kind: "line", from: rev.from, to: rev.to });
    board.fresh.push(`line-${rev.row}`);
  } else if (rev.op === "diff") {
    const cells = Array<string | null>(n).fill(null);
    cells[rev.col] = rev.d;
    board.rows.push({ id: `diff-${rev.row}`, kind: "digits", cells });
    board.fresh.push(`diff-${rev.row}:${rev.col}`);
  } else if (rev.op === "bring") {
    const row = board.rows.find((r) => r.id === `diff-${rev.row}`);
    if (!row?.cells) throw new Error("Missing difference row");
    row.cells[rev.col] = rev.d;
    board.fresh.push(`diff-${rev.row}:${rev.col}`);
  } else if (rev.op === "rem") {
    board.remainder = rev.value;
    board.fresh.push("rem");
  }
}

/** Board after `completed` macro steps have been answered. Fresh marks belong to the last of those steps. */
export function boardAfter(problem: Problem, completed: number): Board {
  const n = problem.digits.length;
  const board: Board = {
    cols: n,
    quotient: Array<string | null>(n).fill(null),
    dividend: [...problem.digits],
    rows: [],
    remainder: null,
    fresh: [],
  };
  const upto = Math.max(0, Math.min(completed, problem.steps.length));
  for (let s = 0; s < upto; s++) {
    if (s === upto - 1) board.fresh = [];
    for (const rev of problem.steps[s].reveals) apply(board, rev);
  }
  return board;
}

export function quotientText(board: Board): string {
  return board.quotient.filter((d) => d !== null).join("");
}

/** A leftover 0 is not written once the next digit has been brought down beside it. */
export function displayDigit(cells: Array<string | null>, index: number): string {
  const digit = cells[index];
  if (digit == null) return "";
  const later = cells.slice(index + 1).some((entry) => entry != null);
  if (digit === "0" && later) return "";
  return digit;
}

/** True when this cell arrived by bringing a dividend digit down beside a difference. */
export function isBroughtDown(cells: Array<string | null>, index: number): boolean {
  if (cells[index] == null) return false;
  return cells.slice(0, index).some((entry) => entry != null);
}

export function writingMarks(problem: Problem): WriteMark[] {
  const marks: WriteMark[] = [];
  for (const step of problem.steps) {
    if (step.skipWrite) {
      marks.push({
        prompt: step.prompt,
        hint: step.hint2,
        expected: "0",
        scratch: true,
        reveal: { op: "scratch" },
        target: { area: "scratch", col: step.targets[0]?.col ?? 0 },
      });
      continue;
    }
    if (step.kind === "subtract") {
      const line = step.reveals.find((r) => r.op === "line");
      const diff = step.reveals.find((r) => r.op === "diff");
      if (!line || !diff || diff.op !== "diff") throw new Error("Subtract step is missing marks");
      marks.push({
        prompt: "Draw the subtraction line.",
        hint: "A straight chalk line under the number you multiplied.",
        expected: "line",
        scratch: false,
        reveal: line,
        target: { area: "line", col: line.to },
      });
      marks.push({
        prompt: step.prompt,
        hint: step.hint2,
        expected: String(step.answer),
        scratch: false,
        reveal: diff,
        target: { area: "diff", col: diff.col },
      });
      continue;
    }
    if (step.kind === "multiply") {
      step.reveals.forEach((rev, i) => {
        if (rev.op !== "prod-start" && rev.op !== "prod-digit") return;
        marks.push({
          prompt: i === 0 ? step.prompt : `Write the next digit of ${step.answer}.`,
          hint: step.hint2,
          expected: rev.d,
          scratch: false,
          reveal: rev,
          target: { area: "product", col: rev.col },
        });
      });
      continue;
    }
    const rev = step.reveals[0];
    const expected = String(step.answer);
    const area = step.kind === "divide" ? "quotient" : step.kind === "bringDown" ? "bring" : "remainder";
    marks.push({
      prompt: step.prompt,
      hint: step.hint2,
      expected: step.kind === "remainder" ? expected : expected,
      scratch: false,
      reveal: rev,
      target: { area, col: step.targets[0]?.col ?? 0 },
    });
  }
  return marks;
}

export function boardAfterMarks(problem: Problem, marks: WriteMark[], completed: number): Board {
  const n = problem.digits.length;
  const board: Board = {
    cols: n,
    quotient: Array<string | null>(n).fill(null),
    dividend: [...problem.digits],
    rows: [],
    remainder: null,
    fresh: [],
  };
  const upto = Math.max(0, Math.min(completed, marks.length));
  for (let i = 0; i < upto; i++) {
    if (i === upto - 1) board.fresh = [];
    apply(board, marks[i].reveal);
  }
  return board;
}

export function workedLines(problem: Problem): string[] {
  const lines: string[] = [];
  for (const step of problem.steps) {
    if (step.kind === "divide" && step.skipWrite) {
      lines.push(`How many ${problem.divisor}s fit into the first digit? 0. We don't write a zero in front.`);
    } else if (step.kind === "divide") {
      lines.push(`How many ${problem.divisor}s fit? ${step.answer}.`);
    } else if (step.kind === "multiply") {
      lines.push(step.prompt.replace("?", String(step.answer)));
    } else if (step.kind === "subtract") {
      lines.push(step.prompt.replace("?", String(step.answer)));
    } else if (step.kind === "bringDown") {
      lines.push(`Bring down ${step.answer}.`);
    } else if (step.kind === "remainder") {
      lines.push(`Left over: ${step.answer}.`);
    }
  }
  lines.push(equationOf(problem));
  return lines;
}
