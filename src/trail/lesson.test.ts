import { describe, expect, it } from "vitest";
import {
  INTRO,
  LIFE,
  PATH,
  actionLabel,
  checkLine,
  dealDone,
  emptyDeal,
  equationParts,
  giveOne,
  groupView,
  leftoverNote,
  paperAsks,
  questionLine,
  shareCounts,
  spokenLine,
  splitOf,
} from "./lesson";

describe("lesson path", () => {
  it("starts with the 6 ÷ 2 formula, then tiny problems, before any paper", () => {
    expect(PATH[0].id).toBe("formula-6");
    expect(PATH[0].formula).toBe(true);
    expect(PATH.slice(0, 4).map((level) => level.mapLabel)).toEqual(["6 ÷ 2", "8 ÷ 2", "9 ÷ 3", "7 ÷ 2"]);
    expect(PATH.slice(0, 8).every((level) => level.mode !== "long")).toBe(true);
    expect(PATH.find((level) => level.mode === "long")?.id).toBe("long-24");
    expect(INTRO).toMatch(/share fairly/);
    expect(INTRO).toMatch(/equal groups/);
  });

  it("deals 6 cookies one at a time to 2 puppies, then checks 2 × 3 = 6", () => {
    const lesson = PATH[0];
    let deal = emptyDeal();
    const seen: number[][] = [];
    while (!dealDone(lesson, deal)) {
      deal = giveOne(lesson, deal);
      seen.push(shareCounts(lesson, deal));
    }
    expect(seen[0]).toEqual([1, 0]);
    expect(seen[1]).toEqual([1, 1]);
    expect(seen.at(-1)).toEqual([3, 3]);
    expect(splitOf(lesson)).toEqual({ each: 3, rem: 0 });
    expect(checkLine(lesson)).toBe("2 × 3 = 6 ✓");
    expect(spokenLine(lesson)).toBe("6 divided by 2 equals 3");
    expect(equationParts(lesson, false).map((part) => part.text)).toEqual(["6", "÷", "2", "=", "?"]);
    expect(equationParts(lesson, true).find((part) => part.label === "each gets")?.text).toBe("3");
  });

  it("says a remainder out loud and sends it to the jar", () => {
    const lesson = PATH.find((level) => level.id === "rem-7")!;
    let deal = emptyDeal();
    while (deal.given < 6) deal = giveOne(lesson, deal);
    expect(shareCounts(lesson, deal)).toEqual([3, 3]);
    expect(dealDone(lesson, deal)).toBe(false);
    expect(actionLabel(lesson, deal)).toMatch(/cookie jar/);
    expect(leftoverNote(lesson)).toMatch(/left over/);
    deal = giveOne(lesson, deal);
    expect(deal.jar).toBe(1);
    expect(dealDone(lesson, deal)).toBe(true);
    expect(equationParts(lesson, true).some((part) => part.label === "R = left over" && part.text === "R 1")).toBe(true);
    expect(checkLine(lesson)).toBe("2 × 3 + 1 = 7 ✓");
  });

  it("packs 12 cookies into boxes of 3", () => {
    const lesson = PATH.find((level) => level.id === "pack-12")!;
    expect(questionLine(lesson)).toMatch(/How many boxes/);
    let deal = emptyDeal();
    while (!dealDone(lesson, deal)) deal = giveOne(lesson, deal);
    expect(groupView(lesson, deal)).toEqual({ sealed: 4, open: 0 });
    expect(splitOf(lesson)).toEqual({ each: 4, rem: 0 });
    expect(equationParts(lesson, true).find((part) => part.label.includes("number of"))?.text).toBe("4");
    expect(checkLine(lesson)).toBe("3 × 4 = 12 ✓");
  });

  it("shares pizza slices, including a leftover slice", () => {
    const even = PATH.find((level) => level.id === "pizza-8")!;
    const odd = PATH.find((level) => level.id === "pizza-9")!;
    expect(splitOf(even)).toEqual({ each: 2, rem: 0 });
    expect(splitOf(odd)).toEqual({ each: 2, rem: 1 });
    expect(questionLine(odd)).toMatch(/slice/);
  });

  it("asks the four paper steps for 52 ÷ 4 before the next digit", () => {
    const lesson = PATH.find((level) => level.id === "long-52")!;
    const asks = paperAsks(lesson);
    expect(asks[0].title).toMatch(/Step 1 of 4: How many 4s fit in 5/);
    expect(asks[0].choices).toContain(1);
    expect(asks[1].title).toMatch(/Multiply 1 × 4/);
    expect(asks[1].answer).toBe(4);
    expect(asks[2].title).toMatch(/Subtract 5 − 4/);
    expect(asks[3].title).toMatch(/Bring down the 2/);
    expect(asks[3].button).toBe("Bring down the 2");
    expect(asks[3].choices).toBeNull();
    expect(asks.at(-1)?.answer).toBe(0);
  });

  it("keeps every real-life story mathematically true", () => {
    expect(LIFE).toHaveLength(8);
    for (const story of LIFE) {
      const { each, rem } = splitOf(story);
      expect(each * story.by + rem).toBe(story.total);
      expect(checkLine(story)).toContain("✓");
      expect(equationParts(story, true).length).toBeGreaterThan(3);
    }
    const oranges = LIFE.find((story) => story.id === "oranges")!;
    expect(splitOf(oranges)).toEqual({ each: 2, rem: 1 });
    const cars = LIFE.find((story) => story.id === "cars")!;
    expect(groupView(cars, { given: 20, jar: 0 })).toEqual({ sealed: 5, open: 0 });
  });
});
