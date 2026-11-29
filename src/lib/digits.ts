/** Offline digit shapes for tracing and a small matcher. Coordinates live in a 0–100 box. */

export interface Point {
  x: number;
  y: number;
}

type Poly = Point[];

function oval(cx: number, cy: number, rx: number, ry: number, n = 28): Poly {
  const pts: Poly = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}

function line(points: Array<[number, number]>): Poly {
  return points.map(([x, y]) => ({ x, y }));
}

export const DIGIT_STROKES: Record<string, Poly[]> = {
  "0": [oval(50, 50, 28, 36)],
  "1": [line([[34, 24], [50, 10], [50, 88]]), line([[30, 88], [72, 88]])],
  "2": [line([[22, 34], [30, 16], [52, 10], [72, 20], [74, 38], [58, 54], [24, 84], [22, 90], [80, 90]])],
  "3": [line([[24, 18], [48, 10], [70, 18], [74, 34], [58, 48], [74, 62], [70, 82], [46, 92], [22, 80]])],
  "4": [line([[68, 10], [18, 62], [86, 62]]), line([[68, 10], [68, 92]])],
  "5": [line([[76, 14], [28, 14], [24, 46], [46, 40], [70, 50], [74, 70], [60, 90], [32, 88], [20, 72]])],
  "6": [line([[68, 18], [48, 10], [26, 28], [18, 58], [24, 80], [46, 92], [68, 82], [74, 64], [60, 50], [36, 54], [22, 68]])],
  "7": [line([[16, 16], [80, 14], [62, 40], [36, 92]])],
  "8": [line([[50, 48], [30, 36], [28, 20], [46, 8], [68, 16], [72, 34], [50, 48], [28, 64], [26, 82], [46, 94], [70, 86], [74, 68], [50, 48]])],
  "9": [line([[40, 54], [24, 42], [28, 20], [48, 8], [70, 18], [74, 38], [58, 54], [70, 70], [64, 92], [44, 92]])],
};

export function sampleStroke(stroke: Poly, step = 5): Point[] {
  if (stroke.length === 0) return [];
  const out: Point[] = [{ ...stroke[0] }];
  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1];
    const b = stroke[i];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(dist / step));
    for (let k = 1; k <= n; k++) {
      out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
    }
  }
  return out;
}

export function digitGuide(digit: string): Point[] {
  const strokes = DIGIT_STROKES[digit];
  if (!strokes) return [];
  return strokes.flatMap((s) => sampleStroke(s, 4));
}

export function lineGuide(): Point[] {
  return sampleStroke(line([[8, 50], [92, 50]]), 4);
}

function nearFraction(from: Point[], to: Point[], threshold: number): number {
  if (from.length === 0 || to.length === 0) return 0;
  const t2 = threshold * threshold;
  let hit = 0;
  for (const g of from) {
    let close = false;
    for (const d of to) {
      const dx = g.x - d.x;
      const dy = g.y - d.y;
      if (dx * dx + dy * dy <= t2) {
        close = true;
        break;
      }
    }
    if (close) hit += 1;
  }
  return hit / from.length;
}

/** Share of guide dots that have a drawn point nearby. `threshold` is in the same units as the points. */
export function coverage(guide: Point[], drawn: Point[], threshold: number): number {
  return nearFraction(guide, drawn, threshold);
}

function bounds(pts: Point[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

/** Map drawn points into the 0–100 box while keeping their shape. */
export function normalize(pts: Point[]): Point[] {
  if (pts.length === 0) return [];
  const b = bounds(pts);
  const size = Math.max(b.w, b.h, 1);
  const ox = b.minX - (size - b.w) / 2;
  const oy = b.minY - (size - b.h) / 2;
  return pts.map((p) => ({ x: ((p.x - ox) / size) * 100, y: ((p.y - oy) / size) * 100 }));
}

function raster(strokes: Poly[], size = 20, thick = 1): Uint8Array {
  const grid = new Uint8Array(size * size);
  const plot = (x: number, y: number) => {
    const cx = Math.round((x / 100) * (size - 1));
    const cy = Math.round((y / 100) * (size - 1));
    for (let dy = -thick; dy <= thick; dy++) {
      for (let dx = -thick; dx <= thick; dx++) {
        const xx = cx + dx;
        const yy = cy + dy;
        if (xx >= 0 && yy >= 0 && xx < size && yy < size) grid[yy * size + xx] = 1;
      }
    }
  };
  for (const stroke of strokes) {
    const pts = sampleStroke(stroke, 3);
    for (const p of pts) plot(p.x, p.y);
  }
  return grid;
}

const PROTO_RASTERS: Record<string, Uint8Array> = Object.fromEntries(
  Object.entries(DIGIT_STROKES).map(([d, strokes]) => {
    const pts = strokes.flatMap((s) => sampleStroke(s, 3));
    return [d, raster([normalize(pts)])];
  }),
);

function rasterFromPoints(pts: Point[]): Uint8Array {
  return raster([normalize(pts)]);
}

function iou(a: Uint8Array, b: Uint8Array): number {
  let inter = 0;
  let union = 0;
  for (let i = 0; i < a.length; i++) {
    const av = a[i];
    const bv = b[i];
    if (av || bv) union += 1;
    if (av && bv) inter += 1;
  }
  return union === 0 ? 0 : inter / union;
}

export interface Recognition {
  digit: string;
  score: number;
  second: number;
}

export function recognizeDigit(drawn: Point[]): Recognition {
  if (drawn.length < 6) return { digit: "", score: 0, second: 0 };
  const grid = rasterFromPoints(drawn);
  let best = "";
  let score = 0;
  let second = 0;
  for (const [digit, proto] of Object.entries(PROTO_RASTERS)) {
    const s = iou(grid, proto);
    if (s > score) {
      second = score;
      score = s;
      best = digit;
    } else if (s > second) {
      second = s;
    }
  }
  return { digit: best, score, second };
}

export function isHorizontalLine(drawn: Point[]): boolean {
  if (drawn.length < 4) return false;
  const b = bounds(drawn);
  if (b.w < 24) return false;
  return b.w > b.h * 2.4;
}

export type Judge = "accept" | "wrong" | "trace";

/**
 * Accept a careful trace, or a freehand digit the matcher is sure about.
 * A confident mismatch asks her to look again. Anything messy falls back to tracing the dots.
 */
export function judgeMark(expected: string, drawn: Point[], cell: number): Judge {
  if (drawn.length < 5) return "trace";
  if (expected === "line") {
    const b = bounds(drawn);
    // A clear left-to-right chalk line is the subtraction bar, even if it isn't glued to the dots.
    if (drawn.length > 6 && b.w > 45 && b.w > b.h * 2.2) return "accept";
    const cov = coverage(lineGuide(), drawn, cell * 0.28);
    if (isHorizontalLine(drawn) && cov >= 0.4) return "accept";
    return "trace";
  }
  const reach = cell * 0.2;
  const guide = digitGuide(expected);
  const cov = coverage(guide, drawn, reach);
  const stayed = nearFraction(drawn, guide, reach);
  const rec = recognizeDigit(drawn);
  const traced = cov >= 0.7 && stayed >= 0.58;
  // A clear other digit (a 7 when the box wants a 1) is not accepted, even if the lines cross.
  if (rec.digit && rec.digit !== expected && rec.score >= 0.5 && rec.score - rec.second >= 0.1) return "wrong";
  if (traced) return "accept";
  if (rec.digit === expected && rec.score >= 0.38 && rec.score - rec.second >= 0.04) return "accept";
  return "trace";
}
