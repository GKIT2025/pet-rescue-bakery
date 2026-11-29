export interface Progress {
  version: 1;
  playerName: string;
  coins: number;
  stars: number;
  streak: number;
  lastPlayDate: string | null;
  animals: string[];
  stickers: string[];
  decor: string[];
  level: number;
  recentMistakes: number[];
  solved: { sharing: number; division: number; writing: number; warmup: number; quiz: number };
  tutorialDone: boolean;
  sound: boolean;
  practice: boolean;
  dailyDate: string | null;
  dailyCount: number;
  dailyClaimed: boolean;
  totalSolved: number;
}

export function defaultProgress(): Progress {
  return {
    version: 1,
    playerName: "Maya",
    coins: 0,
    stars: 0,
    streak: 0,
    lastPlayDate: null,
    animals: ["biscuit"],
    stickers: [],
    decor: [],
    level: 1,
    recentMistakes: [],
    solved: { sharing: 0, division: 0, writing: 0, warmup: 0, quiz: 0 },
    tutorialDone: false,
    sound: true,
    practice: true,
    dailyDate: null,
    dailyCount: 0,
    dailyClaimed: false,
    totalSolved: 0,
  };
}

export function todayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return todayKey(dt);
}

/** Streak still counts if she played today or yesterday. A missed day clears it. */
export function rolledStreak(streak: number, lastPlay: string | null, today: string): number {
  if (!lastPlay) return 0;
  if (lastPlay === today || lastPlay === addDays(today, -1)) return streak;
  return 0;
}

export function streakAfterSolve(streak: number, lastPlay: string | null, today: string): { streak: number; lastPlay: string } {
  const current = rolledStreak(streak, lastPlay, today);
  if (lastPlay === today) return { streak: current, lastPlay: today };
  return { streak: current + 1, lastPlay: today };
}

export function starsFor(mistakes: number, helpUsed: boolean): number {
  if (helpUsed || mistakes >= 4) return 1;
  if (mistakes <= 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

export function coinsFor(stars: number): number {
  return 10 + stars * 10;
}

export function quizStars(correct: number, total: number): number {
  if (total <= 0) return 1;
  const ratio = correct / total;
  if (ratio === 1) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

/** Last three clean problems raise the level. Two bumpy ones lower it. */
export function nextLevel(level: number, recentMistakes: number[]): number {
  const clamped = Math.min(5, Math.max(1, level));
  const last3 = recentMistakes.slice(-3);
  const last2 = recentMistakes.slice(-2);
  if (last3.length === 3 && last3.every((m) => m === 0) && clamped < 5) return clamped + 1;
  if (last2.length === 2 && last2.every((m) => m >= 3) && clamped > 1) return clamped - 1;
  return clamped;
}

export function sanitizeProgress(raw: unknown): Progress {
  const base = defaultProgress();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<Progress>;
  const solved = { ...base.solved, ...(r.solved ?? {}) };
  const name = typeof r.playerName === "string" ? r.playerName.replace(/[^\p{L}\p{N} '\-]/gu, "").slice(0, 12) : base.playerName;
  return {
    ...base,
    ...r,
    version: 1,
    playerName: name || "Maya",
    coins: clampNum(r.coins, 0, 99999, 0),
    stars: clampNum(r.stars, 0, 99999, 0),
    streak: clampNum(r.streak, 0, 9999, 0),
    lastPlayDate: typeof r.lastPlayDate === "string" ? r.lastPlayDate : null,
    animals: Array.isArray(r.animals) && r.animals.length ? Array.from(new Set(["biscuit", ...r.animals.filter((a) => typeof a === "string")])) : base.animals,
    stickers: strList(r.stickers),
    decor: strList(r.decor),
    level: clampNum(r.level, 1, 5, 1),
    recentMistakes: Array.isArray(r.recentMistakes) ? r.recentMistakes.filter((n) => typeof n === "number").slice(-8) : [],
    solved: {
      sharing: clampNum(solved.sharing, 0, 99999, 0),
      division: clampNum(solved.division, 0, 99999, 0),
      writing: clampNum(solved.writing, 0, 99999, 0),
      warmup: clampNum(solved.warmup, 0, 99999, 0),
      quiz: clampNum(solved.quiz, 0, 99999, 0),
    },
    tutorialDone: Boolean(r.tutorialDone),
    sound: r.sound !== false,
    practice: r.practice !== false,
    dailyDate: typeof r.dailyDate === "string" ? r.dailyDate : null,
    dailyCount: clampNum(r.dailyCount, 0, 99, 0),
    dailyClaimed: Boolean(r.dailyClaimed),
    totalSolved: clampNum(r.totalSolved, 0, 99999, 0),
  };
}

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function strList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v) => typeof v === "string");
}

const SAVE_KEY = "pet-rescue-bakery-save-v1";

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return defaultProgress();
  }
}

export function writeProgress(p: Progress): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(p));
  } catch {
    /* Private mode or a full disk. The round still finishes. */
  }
}

export { SAVE_KEY };
