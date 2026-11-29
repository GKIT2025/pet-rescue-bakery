import { describe, expect, it } from "vitest";
import { boardAfter, buildDivision, equationOf } from "../lib/division";
import {
  LEVELS,
  applyHint,
  applyMove,
  digitChoices,
  equationFor,
  hatFor,
  hatUnlockedAt,
  isFair,
  levelById,
  makeItems,
  paperStepsRevealed,
  shareOf,
  starsFor,
  suggest,
  totalCookies,
  wordCount,
} from "./logic";

describe("treat trail", () => {
  it("keeps every phrase short and the math true", () => {
    for (const level of LEVELS) {
      expect(wordCount(level.phrase)).toBeLessThanOrEqual(6);
      const total = totalCookies(level);
      const { each, rem } = shareOf(level);
      expect(each * level.friends + rem).toBe(total);
      expect(equationFor(level)).toBe(
        rem ? `${total} ÷ ${level.friends} = ${each} R ${rem}` : `${total} ÷ ${level.friends} = ${each}`,
      );
      expect(equationFor(level)).toBe(equationOf({ dividend: total, divisor: level.friends, quotient: each, remainder: rem }));
    }
  });

  it("solves every level by following the hand", () => {
    for (const level of LEVELS) {
      let items = makeItems(level);
      for (let step = 0; step < 80 && !isFair(items, level); step++) {
        const hint = suggest(items, level);
        expect(hint, level.id).not.toBeNull();
        items = applyHint(items, hint!);
      }
      expect(isFair(items, level), level.id).toBe(true);
      expect(paperStepsRevealed(items, level)).toBeGreaterThan(0);
    }
  });

  it("keeps the written tens digit back until every friend holds a ten", () => {
    const level = levelById("live-24");
    const loose = makeItems(level).map((item) =>
      item.kind === "cookie" ? { ...item, place: "plate" as const, plate: Number(item.id.slice(1)) % 2 } : item,
    );
    const early = boardAfter(buildDivision(24, 2), paperStepsRevealed(loose, level));
    expect(early.quotient).toEqual([null, null]);

    let shared = makeItems(level);
    shared = applyMove(shared, { id: "c0", place: "plate", plate: 0 });
    shared = applyMove(shared, { id: "c1", place: "plate", plate: 1 });
    const board = boardAfter(buildDivision(24, 2), paperStepsRevealed(shared, level));
    expect(board.quotient[0]).toBe("1");
    expect(board.quotient[1]).toBeNull();
  });

  it("gives three stars when every treat lands on a hungry plate", () => {
    expect(starsFor(0)).toBe(3);
    expect(starsFor(2)).toBe(2);
    expect(starsFor(5)).toBe(1);
  });

  it("unlocks a bow, a crown, then a chef hat", () => {
    expect(hatFor(2)).toBe("");
    expect(hatUnlockedAt(3)).toBe("🎀");
    expect(hatFor(6)).toBe("👑");
    expect(hatUnlockedAt(9)).toBe("🎩");
  });

  it("offers the ones digit she can see on a plate", () => {
    const boss = LEVELS.find((level) => level.placeDigit)!;
    expect(digitChoices(boss)[0]).toBe(shareOf(boss).each % 10);
    expect(new Set(digitChoices(boss)).size).toBe(3);
  });
});
