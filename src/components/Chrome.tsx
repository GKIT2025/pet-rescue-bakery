import { Flame, PawCoin, Star } from "./Art";
import { useGame, type ScreenName } from "../game";
import { rolledStreak, todayKey } from "../lib/progress";
import { ChefOwl } from "./Art";

export function Hud({ gear = true }: { gear?: boolean }) {
  const { progress, go } = useGame();
  const streak = rolledStreak(progress.streak, progress.lastPlayDate, todayKey());
  return (
    <header className="hud">
      <button type="button" className="pill streak" onClick={() => go("daily")}>
        <Flame />
        <span>
          <strong>{streak}-day streak</strong>
          <small>{progress.lastPlayDate === todayKey() ? "Saved today" : "Bake today"}</small>
        </span>
      </button>
      <button type="button" className="pill" onClick={() => go("shop")}>
        <PawCoin />
        <strong>{progress.coins.toLocaleString()}</strong>
      </button>
      <button type="button" className="pill" onClick={() => go("bakebook")}>
        <Star />
        <strong>{progress.stars}</strong>
      </button>
      {gear && (
        <button type="button" className="icon-btn" aria-label="Settings" onClick={() => go("settings")}>
          ⚙
        </button>
      )}
    </header>
  );
}

const TABS: Array<{ id: ScreenName; label: string; icon: string }> = [
  { id: "home", label: "Home", icon: "🏠" },
  { id: "shelter", label: "Rescue", icon: "🐾" },
  { id: "bakebook", label: "Bakebook", icon: "🧁" },
  { id: "daily", label: "Daily", icon: "🎁" },
];

export function TabBar() {
  const { screen, go, tutor } = useGame();
  if (tutor && tutor !== "more") return null;
  return (
    <nav className="tabbar">
      {TABS.map((tab) => (
        <button key={tab.id} type="button" className={screen === tab.id ? "on" : ""} onClick={() => go(tab.id)}>
          <span>{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

export function Coach({
  text,
  nextLabel = "Next",
  onNext,
  hideNext,
}: {
  text: string;
  nextLabel?: string;
  onNext?: () => void;
  hideNext?: boolean;
}) {
  const { skipTutorial } = useGame();
  return (
    <div className="coach">
      <ChefOwl mood="think" />
      <div className="speech">
        <p>{text}</p>
        <div className="coach-row">
          {!hideNext && (
            <button type="button" className="btn" onClick={onNext}>
              {nextLabel}
            </button>
          )}
          <button type="button" className="texty" onClick={skipTutorial}>
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}

export function Back({ to = "home" as ScreenName, label = "Home" }: { to?: ScreenName; label?: string }) {
  const { go } = useGame();
  return (
    <button type="button" className="back" onClick={() => go(to)} aria-label={label}>
      ←
    </button>
  );
}
