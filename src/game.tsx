import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { animalsUnlockedByStars, stickersUnlocked } from "./lib/catalog";
import { playCelebrate, setSoundEnabled } from "./lib/audio";
import {
  coinsFor,
  defaultProgress,
  loadProgress,
  nextLevel,
  quizStars,
  SAVE_KEY,
  sanitizeProgress,
  starsFor,
  streakAfterSolve,
  todayKey,
  writeProgress,
  type Progress,
} from "./lib/progress";

export type ScreenName =
  | "home"
  | "sharing"
  | "division"
  | "writing"
  | "warmup"
  | "quiz"
  | "shelter"
  | "bakebook"
  | "daily"
  | "shop"
  | "settings"
  | "reward"
  | "snack";

export type TutorStep = "welcome" | "sign" | "shelter" | "tap-share" | "sharing" | "oven" | "more";

export interface Miss {
  prompt: string;
  yours: string;
  correct: string;
  lines: string[];
  dividend?: number;
  divisor?: number;
}

export interface Reward {
  equation: string;
  stars: number;
  coins: number;
  animalId?: string;
  stickerId?: string;
  mode: "sharing" | "division" | "writing" | "warmup" | "quiz" | "tutorial";
  quizCorrect?: number;
  quizTotal?: number;
  misses?: Miss[];
  tutorial?: boolean;
  replayFriend?: boolean;
}

export interface RoundResult {
  mode: "sharing" | "division" | "writing" | "warmup" | "quiz";
  mistakes: number;
  helpUsed: boolean;
  equation: string;
  quizCorrect?: number;
  quizTotal?: number;
  misses?: Miss[];
}

interface Game {
  progress: Progress;
  screen: ScreenName;
  reward: Reward | null;
  tutor: TutorStep | null;
  ready: boolean;
  snackFrom: ScreenName;
  go: (screen: ScreenName) => void;
  setName: (name: string) => void;
  toggleSound: () => void;
  togglePractice: () => void;
  completeRound: (result: RoundResult) => void;
  finishTutorial: (mistakes: number) => void;
  skipTutorial: () => void;
  startTutorial: (replay: boolean) => void;
  setTutor: (step: TutorStep | null) => void;
  claimDaily: () => void;
  buyDecor: (id: string) => "ok" | "poor" | "owned";
  resetProgress: () => void;
  snack: (mode: ScreenName) => void;
}

const Ctx = createContext<Game | null>(null);

export function useGame(): Game {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useGame outside provider");
  return ctx;
}

function devFlags() {
  if (!import.meta.env.DEV) return { mode: null as string | null, div: null as string | null, tut: null as string | null };
  const q = new URLSearchParams(location.search);
  return { mode: q.get("mode"), div: q.get("div"), tut: q.get("tut") };
}

async function mirrorSave(p: Progress) {
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (!cap?.isNativePlatform?.()) return;
    const { Preferences } = await import("@capacitor/preferences");
    await Preferences.set({ key: SAVE_KEY, value: JSON.stringify(p) });
  } catch {
    /* The local copy is already written. */
  }
}

async function loadNative(): Promise<Progress | null> {
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (!cap?.isNativePlatform?.()) return null;
    const { Preferences } = await import("@capacitor/preferences");
    const { value } = await Preferences.get({ key: SAVE_KEY });
    if (!value) return null;
    return sanitizeProgress(JSON.parse(value));
  } catch {
    return null;
  }
}

function commit(current: Progress, next: Progress, setProgress: (p: Progress) => void) {
  void current;
  setProgress(next);
  writeProgress(next);
  void mirrorSave(next);
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [screen, setScreen] = useState<ScreenName>("home");
  const [reward, setReward] = useState<Reward | null>(null);
  const [tutor, setTutor] = useState<TutorStep | null>(null);
  const [ready, setReady] = useState(false);
  const [snackFrom, setSnackFrom] = useState<ScreenName>("division");
  const ref = useRef(progress);
  ref.current = progress;

  useEffect(() => {
    setSoundEnabled(progress.sound);
  }, [progress.sound]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      const native = await loadNative();
      let current = ref.current;
      if (native && native.totalSolved >= current.totalSolved) {
        current = native;
        ref.current = native;
        setProgress(native);
        writeProgress(native);
      }
      if (cancel) return;
      const flags = devFlags();
      if (flags.tut === "off") {
        if (flags.mode) setScreen(flags.mode as ScreenName);
      } else if (!current.tutorialDone) {
        setTutor("welcome");
      }
      setReady(true);
    })();
    return () => {
      cancel = true;
    };
  }, []);

  const update = (patch: Partial<Progress>) => {
    const next = { ...ref.current, ...patch };
    ref.current = next;
    commit(ref.current, next, setProgress);
  };

  const go = (next: ScreenName) => setScreen(next);

  const value: Game = {
    progress,
    screen,
    reward,
    tutor,
    ready,
    snackFrom,
    go,
    setTutor,
    setName: (name) => {
      const clean = name.replace(/[^\p{L}\p{N} '\-]/gu, "").slice(0, 12);
      update({ playerName: clean || "Maya" });
    },
    toggleSound: () => update({ sound: !ref.current.sound }),
    togglePractice: () => update({ practice: !ref.current.practice }),
    startTutorial: () => {
      setTutor("welcome");
      setScreen("home");
    },
    skipTutorial: () => {
      update({ tutorialDone: true });
      setTutor(null);
      setScreen("home");
    },
    claimDaily: () => {
      const p = ref.current;
      if (p.dailyClaimed || p.dailyCount < 3 || p.dailyDate !== todayKey()) return;
      update({ dailyClaimed: true, coins: p.coins + 20 });
      playCelebrate();
    },
    buyDecor: (id) => {
      const p = ref.current;
      if (p.decor.includes(id)) return "owned";
      const costs: Record<string, number> = { flower: 20, bell: 30, cushion: 40, apron: 50, whisk: 60, banner: 80 };
      const cost = costs[id];
      if (cost == null) return "poor";
      if (p.coins < cost) return "poor";
      update({ coins: p.coins - cost, decor: [...p.decor, id] });
      return "ok";
    },
    resetProgress: () => {
      const fresh = defaultProgress();
      ref.current = fresh;
      commit(fresh, fresh, setProgress);
      setTutor("welcome");
      setScreen("home");
      setReward(null);
    },
    snack: (mode) => {
      const recent = [...ref.current.recentMistakes, 5].slice(-8);
      update({ recentMistakes: recent, level: nextLevel(ref.current.level, recent) });
      setSnackFrom(mode);
      setScreen("snack");
    },
    completeRound: (result) => {
      const prev = ref.current;
      const stars = result.mode === "quiz" ? quizStars(result.quizCorrect ?? 0, result.quizTotal ?? 1) : starsFor(result.mistakes, result.helpUsed);
      const coins = coinsFor(stars);
      const today = todayKey();
      const streak = streakAfterSolve(prev.streak, prev.lastPlayDate, today);
      const recent = [...prev.recentMistakes, result.helpUsed ? Math.max(result.mistakes, 3) : result.mistakes].slice(-8);
      const level = nextLevel(prev.level, recent);
      const total = prev.totalSolved + 1;
      const animalHits = animalsUnlockedByStars(prev.stars, prev.stars + stars, prev.animals);
      const stickerHits = stickersUnlocked(prev.totalSolved, total, prev.stickers);
      const sameDay = prev.dailyDate === today;
      const next: Progress = {
        ...prev,
        coins: prev.coins + coins,
        stars: prev.stars + stars,
        streak: streak.streak,
        lastPlayDate: streak.lastPlay,
        animals: [...prev.animals, ...animalHits.map((a) => a.id)],
        stickers: [...prev.stickers, ...stickerHits.map((s) => s.id)],
        level,
        recentMistakes: recent,
        solved: { ...prev.solved, [result.mode]: prev.solved[result.mode] + 1 },
        dailyDate: today,
        dailyCount: sameDay ? prev.dailyCount + 1 : 1,
        dailyClaimed: sameDay ? prev.dailyClaimed : false,
        totalSolved: total,
      };
      ref.current = next;
      commit(prev, next, setProgress);
      const gained: Reward = {
        equation: result.equation,
        stars,
        coins,
        animalId: animalHits[0]?.id,
        stickerId: stickerHits[0]?.id,
        mode: result.mode,
        quizCorrect: result.quizCorrect,
        quizTotal: result.quizTotal,
        misses: result.misses,
      };
      setReward(gained);
      setScreen("reward");
      playCelebrate();
    },
    finishTutorial: (mistakes) => {
      const prev = ref.current;
      const stars = Math.min(2, starsFor(mistakes, false));
      const owned = prev.animals.includes("whiskers");
      const coins = owned ? 15 : 30;
      const today = todayKey();
      const streak = streakAfterSolve(prev.streak, prev.lastPlayDate, today);
      let animals = owned ? prev.animals : [...prev.animals, "whiskers"];
      const more = animalsUnlockedByStars(prev.stars, prev.stars + stars, animals);
      animals = [...animals, ...more.map((a) => a.id)];
      const stickers = prev.stickers.includes("cupcake") ? prev.stickers : [...prev.stickers, "cupcake"];
      const sameDay = prev.dailyDate === today;
      const next: Progress = {
        ...prev,
        animals,
        stickers,
        stars: prev.stars + stars,
        coins: prev.coins + coins,
        streak: streak.streak,
        lastPlayDate: streak.lastPlay,
        tutorialDone: true,
        totalSolved: prev.totalSolved + 1,
        dailyDate: today,
        dailyCount: sameDay ? prev.dailyCount + 1 : 1,
        dailyClaimed: sameDay ? prev.dailyClaimed : false,
      };
      ref.current = next;
      commit(prev, next, setProgress);
      setTutor(null);
      setReward({
        equation: "24 ÷ 2 = 12",
        stars,
        coins,
        animalId: owned ? undefined : "whiskers",
        stickerId: prev.stickers.includes("cupcake") ? undefined : "cupcake",
        mode: "tutorial",
        tutorial: true,
        replayFriend: owned,
      });
      setScreen("reward");
      playCelebrate();
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
