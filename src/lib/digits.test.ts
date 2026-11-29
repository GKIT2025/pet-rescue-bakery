import { describe, expect, it } from "vitest";
import { coverage, digitGuide, DIGIT_STROKES, judgeMark, lineGuide, recognizeDigit, sampleStroke } from "./digits";

describe("chalk digits", () => {
  it("recognizes every prototype and a noisy trace of it", () => {
    for (const digit of Object.keys(DIGIT_STROKES)) {
      const pts = digitGuide(digit);
      expect(recognizeDigit(pts).digit).toBe(digit);
      const shaky = pts.map((p, i) => ({ x: p.x + (i % 2 === 0 ? 1.5 : -1.2), y: p.y + (i % 3) - 1 }));
      const judged = judgeMark(digit, shaky, 100);
      expect(judged).toBe("accept");
      expect(coverage(digitGuide(digit), shaky, 30)).toBeGreaterThan(0.58);
    }
  });

  it("accepts a horizontal chalk line and rejects a dot", () => {
    const line = sampleStroke(lineGuide().length ? [{ x: 8, y: 50 }, { x: 92, y: 50 }] : [], 4);
    const drawn = lineGuide();
    expect(judgeMark("line", drawn, 100)).toBe("accept");
    expect(judgeMark("4", [{ x: 50, y: 50 }, { x: 51, y: 51 }, { x: 52, y: 50 }], 100)).toBe("trace");
    expect(line.length).toBeGreaterThan(4);
  });

  it("does not call a 7 a 1", () => {
    expect(judgeMark("1", digitGuide("7"), 100)).toBe("wrong");
  });
});
