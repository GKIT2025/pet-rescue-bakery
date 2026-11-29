import { useEffect, useState } from "react";
import { playTap, setMusicEnabled, setSoundEnabled, unlockAudio } from "../lib/audio";
import { LessonPlay } from "./LessonPlay";
import { INTRO, LIFE, PATH, lessonById, type Lesson } from "./lesson";
import { hatFor } from "./logic";
import { BigPet, CoinIcon, Scene } from "./look";
import "./trail.css";

const SAVE_KEY = "pet-rescue-bakery-save-v3";

interface Save {
  stars: Record<string, 1 | 2 | 3>;
  sound: boolean;
  music: boolean;
  coins: number;
  tutorial: boolean;
  intro: boolean;
}

function loadSave(): Save {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { stars: {}, sound: true, music: true, coins: 0, tutorial: false, intro: false };
    const parsed = JSON.parse(raw) as Partial<Save>;
    return {
      stars: parsed.stars ?? {},
      sound: parsed.sound !== false,
      music: parsed.music !== false,
      coins: typeof parsed.coins === "number" ? parsed.coins : 0,
      tutorial: Boolean(parsed.tutorial),
      intro: Boolean(parsed.intro),
    };
  } catch {
    return { stars: {}, sound: true, music: true, coins: 0, tutorial: false, intro: false };
  }
}

export function TrailApp() {
  const [save, setSave] = useState<Save>(() => loadSave());
  const [screen, setScreen] = useState<"map" | "life" | "play">("map");
  const [lessonId, setLessonId] = useState(PATH[0].id);
  const [fromLife, setFromLife] = useState(false);

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    setSoundEnabled(save.sound);
    setMusicEnabled(save.sound && save.music);
  }, [save]);

  function openLesson(id: string, life: boolean) {
    setLessonId(id);
    setFromLife(life);
    setScreen("play");
    playTap();
  }

  const lesson = lessonById(lessonId);

  return (
    <div className="trail" onPointerDown={() => unlockAudio()}>
      {screen === "map" && (
        <PathMap
          save={save}
          onIntro={() => setSave((current) => ({ ...current, intro: true }))}
          onPlay={(id) => openLesson(id, false)}
          onLife={() => setScreen("life")}
          onToggle={() => setSave((current) => ({ ...current, sound: !current.sound, music: !current.music }))}
        />
      )}
      {screen === "life" && <LifeList onBack={() => setScreen("map")} onPlay={(id) => openLesson(id, true)} />}
      {screen === "play" && (
        <LessonPlay
          key={lesson.id}
          lesson={lesson}
          sound={save.sound}
          coins={save.coins}
          showTips={lesson.formula === true && !save.tutorial}
          onTipsDone={() => setSave((current) => ({ ...current, tutorial: true }))}
          onBack={() => setScreen(fromLife ? "life" : "map")}
          onWin={(stars) => {
            if (lesson.life) return;
            setSave((current) => ({
              ...current,
              coins: current.coins + stars * 20,
              stars: { ...current.stars, [lesson.id]: Math.max(current.stars[lesson.id] ?? 0, stars) as 1 | 2 | 3 },
            }));
          }}
          onNext={() => setScreen(fromLife ? "life" : "map")}
        />
      )}
    </div>
  );
}

function PathMap({
  save,
  onIntro,
  onPlay,
  onLife,
  onToggle,
}: {
  save: Save;
  onIntro: () => void;
  onPlay: (id: string) => void;
  onLife: () => void;
  onToggle: () => void;
}) {
  const cleared = PATH.filter((level) => save.stars[level.id]).length;
  const hat = hatFor(cleared);
  const next = PATH.findIndex((level) => !save.stars[level.id]);
  return (
    <div className="tr-map">
      <Scene name="map" />
      <div className="map-ui">
        <div className="tr-coins"><CoinIcon /> Coins: {save.coins}</div>
        <span className="map-hero"><BigPet id="biscuit" mood="happy" />{hat && <span className="map-hat">{hat}</span>}</span>
        <button type="button" className="tr-sound" aria-label="sound" onClick={onToggle}>{save.sound ? "🔊" : "🔇"}</button>
      </div>
      <div className="map-scroll">
        {!save.intro ? (
          <section className="q-card">
            <h2>{INTRO}</h2>
            <p className="q-why">Sharing: 12 cookies, 3 puppies, how many each? Grouping: 12 cookies, 3 fit in a box, how many boxes?</p>
            <button type="button" className="tr-next" data-action="intro" onClick={onIntro}>Let's play</button>
          </section>
        ) : (
          <>
            <button type="button" className="life-link" data-action="life" onClick={onLife}>Real life stories</button>
            {PATH.map((level, index) => {
              const open = index === 0 || Boolean(save.stars[PATH[index - 1].id]);
              const stars = save.stars[level.id] ?? 0;
              const current = open && index === next;
              return (
                <button
                  key={level.id}
                  type="button"
                  className={current ? "stop on" : "stop"}
                  disabled={!open}
                  data-map-level={level.id}
                  onClick={() => onPlay(level.id)}
                >
                  <b>{level.mapLabel}</b>
                  <span>{open ? `Stars: ${"★".repeat(stars)}${"☆".repeat(3 - stars)}` : "Locked"}</span>
                  {current && <span className="tr-hand inline">👇</span>}
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}

function LifeList({ onBack, onPlay }: { onBack: () => void; onPlay: (id: string) => void }) {
  return (
    <div className="tr-map">
      <Scene name="park" />
      <div className="map-ui">
        <button type="button" className="tr-back" data-back onClick={onBack}>←</button>
        <p className="wood-sign">Real life</p>
      </div>
      <div className="map-scroll">
        <section className="q-card">
          <h2>Everyday dividing</h2>
          <p className="q-why">Tap a story. Move the things into equal groups.</p>
        </section>
        {LIFE.map((story) => (
          <button key={story.id} type="button" className="stop" data-life={story.id} onClick={() => onPlay(story.id)}>
            <b>{story.mapLabel}</b>
            <span>{story.mode === "group" ? "Grouping" : "Sharing"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export type { Lesson };
