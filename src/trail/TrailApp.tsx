import { useEffect, useMemo, useRef, useState } from "react";
import { DivisionBoard } from "../components/DivisionBoard";
import { playCelebrate, playChomp, playCorrect, playDrop, playPop, playSoft, playTap, setMusicEnabled, setSoundEnabled, unlockAudio } from "../lib/audio";
import { boardAfter, buildDivision } from "../lib/division";
import {
  LEVELS,
  applyHint,
  applyMove,
  digitChoices,
  equationFor,
  fairToss,
  hatFor,
  hatUnlockedAt,
  isFair,
  levelById,
  makeItems,
  paperStepsRevealed,
  plateValue,
  shareOf,
  smashCrate,
  starsFor,
  suggest,
  totalCookies,
  type Item,
  type LevelDef,
} from "./logic";
import { BigPet, CoinIcon, Confetti, CrateFace, CookieFace, Dragon, DragonBadge, FancyPlate, FlyingTreat, GoldStar, LockIcon, SPOTS, Scene, sceneFor } from "./look";
import "./trail.css";

const SAVE_KEY = "pet-rescue-bakery-save-v2";
const FRIENDS = ["biscuit", "patches", "whiskers", "clover", "inky", "mochi"];
const COINS_PER_STAR = 20;

interface Save {
  stars: Record<string, 1 | 2 | 3>;
  sound: boolean;
  music: boolean;
  coins: number;
}

function loadSave(): Save {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { stars: {}, sound: true, music: true, coins: 0 };
    const parsed = JSON.parse(raw) as Save;
    return {
      stars: parsed.stars ?? {},
      sound: parsed.sound !== false,
      music: parsed.music !== false,
      coins: typeof parsed.coins === "number" ? parsed.coins : 0,
    };
  } catch {
    return { stars: {}, sound: true, music: true, coins: 0 };
  }
}

function speak(text: string, on: boolean) {
  if (!on || typeof speechSynthesis === "undefined") return;
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.95;
  utter.pitch = 1.35;
  speechSynthesis.speak(utter);
}

export function TrailApp() {
  const [save, setSave] = useState<Save>(() => loadSave());
  const [screen, setScreen] = useState<"map" | "level">(() => (Object.keys(loadSave().stars).length ? "map" : "level"));
  const [levelId, setLevelId] = useState(LEVELS[0].id);

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    setSoundEnabled(save.sound);
    setMusicEnabled(save.sound && save.music);
  }, [save]);

  function openLevel(id: string) {
    setLevelId(id);
    setScreen("level");
    speak(levelById(id).phrase, save.sound);
  }

  return (
    <div className="trail" onPointerDown={() => unlockAudio()}>
      {screen === "map" ? (
        <Map
          save={save}
          onPlay={openLevel}
          onToggle={() => setSave((current) => ({ ...current, sound: !current.sound, music: !current.music }))}
        />
      ) : (
        <LevelPlay
          level={levelById(levelId)}
          sound={save.sound}
          coins={save.coins}
          newHat={save.stars[levelId] ? "" : hatUnlockedAt(Object.keys(save.stars).length + 1)}
          firstClear={!save.stars[levelId]}
          onBack={() => setScreen("map")}
          onWin={(stars) => {
            setSave((current) => ({
              ...current,
              coins: current.coins + stars * COINS_PER_STAR,
              stars: { ...current.stars, [levelId]: Math.max(current.stars[levelId] ?? 0, stars) as 1 | 2 | 3 },
            }));
          }}
          onNext={() => setScreen("map")}
        />
      )}
    </div>
  );
}

function CoinPill({ coins }: { coins: number }) {
  const [shown, setShown] = useState(coins);
  const prev = useRef(coins);
  useEffect(() => {
    const from = prev.current;
    prev.current = coins;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      setShown(Math.round(from + (coins - from) * t));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [coins]);
  return (
    <div className="tr-coins">
      <CoinIcon />
      {shown}
    </div>
  );
}

function Map({ save, onPlay, onToggle }: { save: Save; onPlay: (id: string) => void; onToggle: () => void }) {
  const cleared = LEVELS.filter((level) => save.stars[level.id]).length;
  const currentIndex = LEVELS.findIndex((level) => !save.stars[level.id]);
  const goal = currentIndex < 0 ? LEVELS.length - 1 : currentIndex;
  const [at, setAt] = useState(() => Math.max(0, goal - (cleared > 0 ? 1 : 0)));
  const hat = hatFor(cleared);
  useEffect(() => {
    const timer = window.setTimeout(() => setAt(goal), 80);
    return () => window.clearTimeout(timer);
  }, [goal]);
  const spot = SPOTS[at] ?? SPOTS[0];
  const line = SPOTS.map((point) => `${point.x},${point.y}`).join(" ");
  return (
    <div className="tr-map">
      <Scene name="map" />
      <svg className="map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <polyline points={line} fill="none" stroke="#c4843e" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        <polyline points={line} fill="none" stroke="#fff6df" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      {LEVELS.map((level, index) => {
        const open = index === 0 || Boolean(save.stars[LEVELS[index - 1].id]);
        const stars = save.stars[level.id] ?? 0;
        const current = open && index === currentIndex;
        const point = SPOTS[index];
        return (
          <button
            key={level.id}
            type="button"
            className={current ? "tr-node on" : "tr-node"}
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
            disabled={!open}
            data-map-level={level.id}
            aria-label={level.id}
            onClick={() => onPlay(level.id)}
          >
            {level.boss ? <DragonBadge /> : <CookieFace />}
            <span className="node-stars">
              {[0, 1, 2].map((star) => (
                <i key={star} className={star < stars ? "on" : ""} />
              ))}
            </span>
            {!open && <LockIcon />}
            {current && <Hand x={18} y={18} label="👇" inline />}
          </button>
        );
      })}
      <div className="map-biscuit" style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
        <BigPet id="biscuit" mood="happy" />
        {hat && <span className="map-hat">{hat}</span>}
      </div>
      <div className="map-ui">
        <CoinPill coins={save.coins} />
        <div className="tr-followers" aria-hidden>
          {LEVELS.slice(0, cleared).map((level) => (
            <BigPet key={level.id} id={FRIENDS[(LEVELS.indexOf(level) + 1) % FRIENDS.length]} mood="happy" />
          ))}
        </div>
        <button type="button" className="tr-sound" aria-label="sound" onClick={onToggle}>
          {save.sound ? "🔊" : "🔇"}
        </button>
      </div>
    </div>
  );
}

function Hand({ x, y, label, inline }: { x: number; y: number; label: string; inline?: boolean }) {
  if (inline) return <span className="tr-hand" style={{ position: "absolute", left: x, top: y }}>{label}</span>;
  return (
    <span className="tr-hand" style={{ left: x, top: y }} aria-hidden>
      {label}
    </span>
  );
}

function Ticker({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 800);
      setN(Math.round(to * t));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <span>+{n}</span>;
}

function LevelPlay({
  level,
  sound,
  coins,
  newHat,
  firstClear,
  onBack,
  onWin,
  onNext,
}: {
  level: LevelDef;
  sound: boolean;
  coins: number;
  newHat: string;
  firstClear: boolean;
  onBack: () => void;
  onWin: (stars: 1 | 2 | 3) => void;
  onNext: () => void;
}) {
  const [items, setItems] = useState<Item[]>(() => makeItems(level));
  const [combo, setCombo] = useState(1);
  const misses = useRef(0);
  const [picked, setPicked] = useState(false);
  const [shake, setShake] = useState(false);
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null);
  const [hat] = useState(newHat);
  const [joined] = useState(firstClear);
  const [crumbs, setCrumbs] = useState<{ id: number; x: number; y: number; color: string }[]>([]);
  const [flights, setFlights] = useState<{ id: number; x: number; y: number; dx: number; dy: number; kind: "cookie" | "crate" }[]>([]);
  const [chomp, setChomp] = useState<number[]>([]);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null);
  const reported = useRef(false);
  const problem = useMemo(() => buildDivision(totalCookies(level), level.friends), [level]);
  const fair = isFair(items, level);
  const showCheer = fair && (!level.placeDigit || picked);
  const friendId = FRIENDS[(LEVELS.findIndex((entry) => entry.id === level.id) + 1) % FRIENDS.length];

  useEffect(() => {
    if (!fair || reported.current) return;
    if (level.placeDigit && !picked) return;
    reported.current = true;
    onWin(starsFor(misses.current));
    playCelebrate();
    speak("So fair!", sound);
  }, [fair, picked, level.placeDigit, onWin, sound]);

  useEffect(() => {
    function point() {
      if (fair && level.placeDigit && !picked) {
        const digit = document.querySelector(`[data-digit="${shareOf(level).each % 10}"]`);
        if (!digit) return;
        const box = digit.getBoundingClientRect();
        setHand({ x: box.left + box.width / 2 - 16, y: box.top - 6 });
        return;
      }
      if (fair || drag) return;
      const hint = suggest(items, level);
      if (!hint) return;
      const from = document.querySelector(`[data-item="${hint.id}"]`);
      const paw = document.querySelector("[data-toss]");
      const target = hint.kind === "smash" ? from : (from ?? paw);
      if (!target) return;
      const box = target.getBoundingClientRect();
      setHand({ x: box.left + box.width / 2 - 16, y: box.top + box.height / 2 - 8 });
    }
    point();
    const timer = window.setInterval(point, 2200);
    return () => window.clearInterval(timer);
  }, [items, fair, drag, level, picked]);

  function burst(x: number, y: number) {
    const colors = ["#e0a15a", "#f48fb1", "#ffe56a", "#fff", "#7dce82"];
    setCrumbs(colors.map((color, index) => ({ id: Date.now() + index, x: x + (index - 2) * 16, y: y - (index % 3) * 12, color })));
    window.setTimeout(() => setCrumbs([]), 700);
  }

  function launch(before: Item[], after: Item[]) {
    const origin = document.querySelector("[data-toss]")?.getBoundingClientRect();
    if (!origin) return;
    const moved = after.filter((item) => {
      const prev = before.find((entry) => entry.id === item.id);
      return prev && item.place === "plate" && (prev.place !== "plate" || prev.plate !== item.plate);
    });
    if (!moved.length) return;
    const next = moved.flatMap((item, index) => {
      const plate = document.querySelector(`[data-plate="${item.plate}"]`)?.getBoundingClientRect();
      if (!plate) return [];
      const x = origin.left + origin.width / 2;
      const y = origin.top + 8;
      return [{ id: Date.now() + index, x, y, dx: plate.left + plate.width / 2 - x, dy: plate.top + 30 - y, kind: item.kind }];
    });
    setFlights(next);
    playPop();
    const plates = [...new Set(moved.map((item) => item.plate))];
    window.setTimeout(() => {
      setChomp(plates);
      playChomp();
      burst(origin.left + origin.width / 2, origin.top);
      window.setTimeout(() => setChomp([]), 500);
    }, 480);
    window.setTimeout(() => setFlights([]), 600);
  }

  function bump(good: boolean) {
    setCombo((value) => (good ? value + 1 : 1));
    if (good) playCorrect();
    else {
      misses.current += 1;
      playSoft();
    }
  }

  function drop(id: string, event: React.PointerEvent) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    const moved = Boolean(drag?.moved) || Math.hypot(event.clientX - (drag?.ox ?? event.clientX), event.clientY - (drag?.oy ?? event.clientY)) > 12;
    if (item.kind === "crate" && item.place === "pile" && !moved) {
      setItems(smashCrate(items, id));
      setShake(true);
      window.setTimeout(() => setShake(false), 350);
      playDrop();
      burst(event.clientX, event.clientY);
      return;
    }
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const plate = el?.closest("[data-plate]")?.getAttribute("data-plate");
    const jar = el?.closest("[data-jar]");
    if (plate != null) {
      const index = Number(plate);
      if (item.kind === "crate" && plateValue(items, index) + 10 > shareOf(level).each) {
        bump(false);
        return;
      }
      const good = plateValue(items, index) < shareOf(level).each;
      setItems(applyMove(items, { id, place: "plate", plate: index }));
      bump(good);
      if (good) {
        setChomp([index]);
        playChomp();
        window.setTimeout(() => setChomp([]), 450);
      }
      return;
    }
    if (jar && item.kind === "cookie") {
      setItems(applyMove(items, { id, place: "jar" }));
      playDrop();
    }
  }

  function toss() {
    playTap();
    const tossed = fairToss(items, level);
    if (JSON.stringify(tossed) !== JSON.stringify(items)) {
      launch(items, tossed);
      setItems(tossed);
      setCombo((value) => value + 1);
      playCorrect();
      return;
    }
    const hint = suggest(items, level);
    if (!hint) return;
    const next = applyHint(items, hint);
    if (hint.kind === "smash") {
      setShake(true);
      window.setTimeout(() => setShake(false), 350);
      playDrop();
      const paw = document.querySelector("[data-toss]")?.getBoundingClientRect();
      if (paw) burst(paw.left + paw.width / 2, paw.top);
    } else {
      launch(items, next);
      playCorrect();
    }
    setItems(next);
    setCombo((value) => value + 1);
  }

  const stars = starsFor(misses.current);
  const equation = equationFor(level);
  const revealed = paperStepsRevealed(items, level);
  const each = shareOf(level).each;

  return (
    <div className={`tr-level ${shake ? "tr-shake" : ""}`} data-level={level.id}>
      <Scene name={sceneFor(level.id)} />
      <div className="tr-top">
        <button type="button" className="tr-back" aria-label="back" data-back onClick={onBack}>
          ←
        </button>
        <CoinPill coins={coins} />
        {combo > 1 && <div className="tr-combo">x{combo}</div>}
      </div>
      <p className="tr-phrase wood-sign">{level.phrase}</p>
      {level.boss && <Dragon cheer={showCheer} />}
      {level.paper === "live" && (
        <div className="tr-paper" data-paper-steps={revealed}>
          <DivisionBoard board={boardAfter(problem, revealed)} divisor={level.friends} />
        </div>
      )}
      <div className="tr-stage">
        <div className="tr-pile">
          {items
            .filter((item) => item.place === "pile")
            .map((item) => (
              <button
                key={item.id}
                type="button"
                className={item.kind === "crate" ? "tr-token crate" : "tr-token"}
                data-item={item.id}
                data-kind={item.kind}
                aria-label={item.kind}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  setDrag({ id: item.id, x: event.clientX, y: event.clientY, ox: event.clientX, oy: event.clientY, moved: false });
                }}
                onPointerMove={(event) => {
                  if (!drag || drag.id !== item.id) return;
                  if (Math.hypot(event.movementX, event.movementY) > 0) {
                    setDrag({ ...drag, x: event.clientX, y: event.clientY, moved: true });
                  }
                }}
                onPointerUp={(event) => {
                  drop(item.id, event);
                  setDrag(null);
                }}
              >
                {item.kind === "cookie" ? <CookieFace /> : <CrateFace />}
              </button>
            ))}
        </div>
        <div className="tr-actions">
          <button type="button" className="tr-toss" data-toss aria-label="toss" onClick={toss}>
            <svg viewBox="0 0 64 48" width="70" height="52" aria-hidden>
              <ellipse cx="16" cy="14" rx="7" ry="9" fill="#106bc7" />
              <ellipse cx="32" cy="8" rx="7" ry="9" fill="#106bc7" />
              <ellipse cx="48" cy="14" rx="7" ry="9" fill="#106bc7" />
              <ellipse cx="32" cy="30" rx="16" ry="12" fill="#106bc7" />
            </svg>
          </button>
          {shareOf(level).rem > 0 && (
            <button type="button" className="tr-jar" data-jar aria-label="jar">
              🍯 {items.filter((item) => item.place === "jar").length}
            </button>
          )}
        </div>
        <div className={`tr-plates n${level.friends}`}>
          {Array.from({ length: level.friends }, (_, index) => {
            const value = plateValue(items, index);
            const mood = showCheer || value >= each ? "happy" : value > 0 ? "idle" : "hungry";
            return (
              <button key={index} type="button" className={showCheer ? "tr-plate happy" : "tr-plate"} data-plate={index} aria-label={`plate ${index}`}>
                <BigPet id={FRIENDS[index % FRIENDS.length]} mood={mood} chomp={chomp.includes(index)} />
                <span className="tr-mini">
                  {items
                    .filter((item) => item.place === "plate" && item.plate === index)
                    .map((item) => (
                      <i
                        key={item.id}
                        className={item.kind === "crate" ? "tr-dot crate" : "tr-dot"}
                        data-item={item.id}
                        data-kind={item.kind}
                        onPointerDown={(event) => {
                          event.stopPropagation();
                          event.currentTarget.setPointerCapture(event.pointerId);
                          setDrag({ id: item.id, x: event.clientX, y: event.clientY, ox: event.clientX, oy: event.clientY, moved: false });
                        }}
                        onPointerUp={(event) => {
                          event.stopPropagation();
                          drop(item.id, event);
                          setDrag(null);
                        }}
                      >
                        {item.kind === "crate" ? "10" : ""}
                      </i>
                    ))}
                </span>
                <FancyPlate />
              </button>
            );
          })}
        </div>
      </div>
      {drag && (
        <div className="tr-drag" style={{ left: drag.x, top: drag.y }}>
          <CookieFace />
        </div>
      )}
      {hand && !drag && !showCheer && <Hand x={hand.x} y={hand.y} label="👇" />}
      {crumbs.map((crumb) => (
        <i key={crumb.id} className="crumb-burst" style={{ left: crumb.x, top: crumb.y, background: crumb.color }} />
      ))}
      {flights.map((flight) => (
        <FlyingTreat key={flight.id} {...flight} />
      ))}
      {fair && level.placeDigit && !picked && (
        <div className="tr-digits">
          {digitChoices(level).map((digit) => (
            <button
              key={digit}
              type="button"
              className="tr-digit"
              data-digit={digit}
              onClick={() => {
                if (digit === shareOf(level).each % 10) {
                  setPicked(true);
                  playCorrect();
                } else {
                  playSoft();
                  setShake(true);
                  window.setTimeout(() => setShake(false), 300);
                }
              }}
            >
              {digit}
            </button>
          ))}
        </div>
      )}
      {showCheer && (
        <div className="tr-cheer" data-win={equation}>
          <Confetti />
          <div className="cheer-card">
          <p className="tr-phrase">So fair!</p>
          <p className="tr-eq" data-equation={equation}>
            {equation}
          </p>
          <div className="tr-stars">
            {[0, 1, 2].map((star) => (star < stars ? <GoldStar key={star} delay={star * 0.15} /> : <GoldStar key={star} delay={0.4} />))}
          </div>
          {joined && (
            <div className="join-pet">
              <BigPet id={friendId} mood="happy" />
              <p className="tr-phrase">New friend!</p>
            </div>
          )}
          <p className="coin-pop">
            <CoinIcon /> <Ticker to={stars * COINS_PER_STAR} />
          </p>
          {hat && <p className="tr-phrase">New hat! {hat}</p>}
          {level.paper === "live" && (
            <div className="tr-paper">
              <DivisionBoard board={boardAfter(problem, problem.steps.length)} divisor={level.friends} />
            </div>
          )}
          <button type="button" className="tr-next" data-next onClick={onNext}>
            Next
          </button>
          </div>
        </div>
      )}
    </div>
  );
}
