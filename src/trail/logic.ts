import { buildDivision, equationOf } from "../lib/division";

export type Place = "pile" | "plate" | "jar";

export interface Item {
  id: string;
  kind: "cookie" | "crate";
  place: Place;
  plate: number;
}

export interface LevelDef {
  id: string;
  crates: number;
  loose: number;
  friends: number;
  paper: "end" | "live";
  boss?: boolean;
  placeDigit?: boolean;
  phrase: string;
}

export const LEVELS: LevelDef[] = [
  { id: "share-4", crates: 0, loose: 4, friends: 2, paper: "end", phrase: "Share!" },
  { id: "share-6", crates: 0, loose: 6, friends: 2, paper: "end", phrase: "More treats!" },
  { id: "share-9", crates: 0, loose: 9, friends: 3, paper: "end", phrase: "Three friends!" },
  { id: "left-7", crates: 0, loose: 7, friends: 3, paper: "end", phrase: "Extras in jar!" },
  { id: "smash-10", crates: 1, loose: 0, friends: 2, paper: "end", phrase: "Smash the crate!" },
  { id: "live-24", crates: 2, loose: 4, friends: 2, paper: "live", phrase: "Share crates!" },
  { id: "live-52", crates: 5, loose: 2, friends: 4, paper: "live", phrase: "Big share!" },
  { id: "live-29", crates: 2, loose: 9, friends: 4, paper: "live", phrase: "Smash both!" },
  { id: "boss-36", crates: 3, loose: 6, friends: 3, paper: "live", boss: true, placeDigit: true, phrase: "Feed dragon!" },
];

export function levelById(id: string): LevelDef {
  const found = LEVELS.find((level) => level.id === id);
  if (!found) throw new Error(`Unknown level ${id}`);
  return found;
}

export function totalCookies(level: LevelDef): number {
  return level.crates * 10 + level.loose;
}

export function shareOf(level: LevelDef): { each: number; rem: number } {
  const total = totalCookies(level);
  return { each: Math.floor(total / level.friends), rem: total % level.friends };
}

export function equationFor(level: LevelDef): string {
  return equationOf(buildDivision(totalCookies(level), level.friends));
}

export function makeItems(level: LevelDef): Item[] {
  const items: Item[] = [];
  for (let i = 0; i < level.crates; i++) items.push({ id: `c${i}`, kind: "crate", place: "pile", plate: -1 });
  for (let i = 0; i < level.loose; i++) items.push({ id: `k${i}`, kind: "cookie", place: "pile", plate: -1 });
  return items;
}

export function plateValue(items: Item[], plate: number): number {
  return items
    .filter((item) => item.place === "plate" && item.plate === plate)
    .reduce((sum, item) => sum + (item.kind === "crate" ? 10 : 1), 0);
}

export function isFair(items: Item[], level: LevelDef): boolean {
  const { each, rem } = shareOf(level);
  if (items.some((item) => item.place === "pile")) return false;
  const jar = items.filter((item) => item.place === "jar");
  if (jar.length !== rem) return false;
  if (jar.some((item) => item.kind === "crate")) return false;
  for (let plate = 0; plate < level.friends; plate++) {
    if (plateValue(items, plate) !== each) return false;
  }
  return true;
}

export function smashCrate(items: Item[], id: string): Item[] {
  const crate = items.find((item) => item.id === id && item.kind === "crate" && item.place === "pile");
  if (!crate) return items;
  const cookies: Item[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${id}-b${index}`,
    kind: "cookie",
    place: "pile",
    plate: -1,
  }));
  return [...items.filter((item) => item.id !== id), ...cookies];
}

export interface Move {
  id: string;
  place: Place;
  plate?: number;
}

export function applyMove(items: Item[], move: Move): Item[] {
  return items.map((item) =>
    item.id === move.id ? { ...item, place: move.place, plate: move.place === "plate" ? (move.plate ?? -1) : -1 } : item,
  );
}

function lowestShort(items: Item[], level: LevelDef): number | null {
  const { each } = shareOf(level);
  let best: number | null = null;
  let bestValue = Infinity;
  for (let plate = 0; plate < level.friends; plate++) {
    const value = plateValue(items, plate);
    if (value < each && value < bestValue) {
      best = plate;
      bestValue = value;
    }
  }
  return best;
}

export type Hint = { kind: "smash"; id: string } | { kind: "move"; id: string; place: Place; plate?: number };

/** The next helpful move. The hand and the tests both follow this. */
export function suggest(items: Item[], level: LevelDef): Hint | null {
  if (isFair(items, level)) return null;
  const { each } = shareOf(level);

  for (let plate = 0; plate < level.friends; plate++) {
    if (plateValue(items, plate) <= each) continue;
    const cookie = items.find((item) => item.place === "plate" && item.plate === plate && item.kind === "cookie");
    if (!cookie) continue;
    const dest = lowestShort(items, level);
    if (dest != null) return { kind: "move", id: cookie.id, place: "plate", plate: dest };
    return { kind: "move", id: cookie.id, place: "jar" };
  }

  const crates = items.filter((item) => item.place === "pile" && item.kind === "crate");
  if (crates.length) {
    const takers: number[] = [];
    for (let plate = 0; plate < level.friends; plate++) {
      if (plateValue(items, plate) + 10 <= each) takers.push(plate);
    }
    if (takers.length === level.friends && crates.length >= level.friends) {
      takers.sort((a, b) => plateValue(items, a) - plateValue(items, b));
      return { kind: "move", id: crates[0].id, place: "plate", plate: takers[0] };
    }
    return { kind: "smash", id: crates[0].id };
  }

  const cookies = items.filter((item) => item.place === "pile" && item.kind === "cookie");
  if (cookies.length) {
    const dest = lowestShort(items, level);
    if (dest != null) return { kind: "move", id: cookies[0].id, place: "plate", plate: dest };
    return { kind: "move", id: cookies[0].id, place: "jar" };
  }

  const jarCookie = items.find((item) => item.place === "jar");
  const dest = lowestShort(items, level);
  if (jarCookie && dest != null) return { kind: "move", id: jarCookie.id, place: "plate", plate: dest };
  return null;
}

export function applyHint(items: Item[], hint: Hint): Item[] {
  if (hint.kind === "smash") return smashCrate(items, hint.id);
  return applyMove(items, hint);
}

/** One fair toss: one cookie onto every plate that still needs some. */
export function fairToss(items: Item[], level: LevelDef): Item[] {
  const { each, rem } = shareOf(level);
  let next = items;
  let moved = false;
  for (let plate = 0; plate < level.friends; plate++) {
    if (plateValue(next, plate) >= each) continue;
    const cookie = next.find((item) => item.place === "pile" && item.kind === "cookie");
    if (!cookie) break;
    next = applyMove(next, { id: cookie.id, place: "plate", plate });
    moved = true;
  }
  if (moved) return next;
  const platesFull = Array.from({ length: level.friends }, (_, plate) => plateValue(next, plate) >= each).every(Boolean);
  const cookie = next.find((item) => item.place === "pile" && item.kind === "cookie");
  const jar = next.filter((item) => item.place === "jar").length;
  if (platesFull && cookie && jar < rem) return applyMove(next, { id: cookie.id, place: "jar" });
  return next;
}

export function starsFor(hints: number): 1 | 2 | 3 {
  if (hints <= 0) return 3;
  if (hints <= 2) return 2;
  return 1;
}

export function digitChoices(level: LevelDef): number[] {
  const ones = shareOf(level).each % 10;
  const options = new Set<number>([ones]);
  let n = 0;
  while (options.size < 3) {
    const candidate = (ones + 1 + n) % 10;
    options.add(candidate);
    n += 1;
  }
  return [...options];
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export const HATS = [
  { need: 3, emoji: "🎀" },
  { need: 6, emoji: "👑" },
  { need: 9, emoji: "🎩" },
] as const;

/** The fanciest hat she has earned. Empty until three stops are cleared. */
export function hatFor(cleared: number): string {
  let emoji = "";
  for (const hat of HATS) if (cleared >= hat.need) emoji = hat.emoji;
  return emoji;
}

/** A hat that appears the moment this clear count is reached. */
export function hatUnlockedAt(cleared: number): string {
  return HATS.find((hat) => hat.need === cleared)?.emoji ?? "";
}

/**
 * Written steps stay in step with the plates.
 * A quotient digit appears only once every friend already holds the cookies it stands for.
 */
export function paperStepsRevealed(items: Item[], level: LevelDef): number {
  const problem = buildDivision(totalCookies(level), level.friends);
  if (level.paper !== "live" && !isFair(items, level)) return 0;
  if (isFair(items, level)) return problem.steps.length;
  let minPlate = Infinity;
  for (let plate = 0; plate < level.friends; plate++) minPlate = Math.min(minPlate, plateValue(items, plate));
  if (!Number.isFinite(minPlate)) minPlate = 0;
  const places = problem.digits.length;
  let explained = 0;
  let reveal = 0;
  for (const step of problem.steps) {
    if (step.kind === "divide" && !step.skipWrite) {
      const written = step.reveals.find((rev) => rev.op === "q");
      const col = written && written.op === "q" ? written.col : 0;
      const next = explained + step.answer * 10 ** (places - 1 - col);
      if (minPlate < next) break;
      explained = next;
    }
    if (step.kind === "remainder") {
      const jar = items.filter((item) => item.place === "jar" && item.kind === "cookie").length;
      if (jar < shareOf(level).rem) break;
    }
    reveal += 1;
  }
  return reveal;
}
