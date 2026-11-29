import { useState } from "react";
import { DecorArt, Pet, StickerArt } from "../components/Art";
import { Back, Hud } from "../components/Chrome";
import { useGame } from "../game";
import { playCorrect, playSoft } from "../lib/audio";
import { ANIMALS, DECOR, STICKERS, nextAnimalGoal } from "../lib/catalog";
import { todayKey } from "../lib/progress";
import { APP_VERSION_CODE, APP_VERSION_NAME, UPDATE_URL } from "../version";

export function ShelterScreen() {
  const { progress } = useGame();
  const goal = nextAnimalGoal(progress.stars, progress.animals);
  return (
    <div className="page">
      <Hud />
      <div className="play-top"><Back /><h2>Shelter</h2></div>
      <p>{progress.animals.length} friends home. {goal ? `${goal.remaining} more stars until ${goal.animal.name} the ${goal.animal.species.toLowerCase()} arrives.` : "Every bed is full."}</p>
      <div className="friend-grid">
        {ANIMALS.map((animal) => {
          const owned = progress.animals.includes(animal.id);
          return (
            <article key={animal.id} className={owned ? "card owned" : "card locked"}>
              {owned ? <Pet id={animal.id} /> : <span className="q">?</span>}
              <strong>{owned ? animal.name : "???"}</strong>
              <small>{owned ? animal.blurb : animal.tutorial ? "Finish the first lesson" : `${animal.at} stars`}</small>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function BakebookScreen() {
  const { progress } = useGame();
  return (
    <div className="page">
      <Hud />
      <div className="play-top"><Back /><h2>Bakebook</h2></div>
      <section className="card">
        <h3>How long division goes</h3>
        <ol className="recipe">
          <li>Divide: how many groups fit in the digits you're looking at?</li>
          <li>Multiply that answer by the divisor.</li>
          <li>Subtract. Draw the line, then write what is left.</li>
          <li>Bring down the next digit and start again.</li>
          <li>If the last leftover is smaller than the divisor, that is the remainder.</li>
        </ol>
      </section>
      <p>Problems baked: {progress.totalSolved}. Sharing {progress.solved.sharing}, oven {progress.solved.division}, chalk {progress.solved.writing}, warm-ups {progress.solved.warmup}, quizzes {progress.solved.quiz}.</p>
      <div className="friend-grid">
        {STICKERS.map((sticker) => (
          <article key={sticker.id} className={progress.stickers.includes(sticker.id) ? "card owned" : "card locked"}>
            <StickerArt id={sticker.id} />
            <strong>{progress.stickers.includes(sticker.id) ? sticker.name : "Stick me later"}</strong>
            <small>{progress.stickers.includes(sticker.id) ? "In the book" : `After ${sticker.at} bakes`}</small>
          </article>
        ))}
      </div>
    </div>
  );
}

export function DailyScreen() {
  const { progress, claimDaily } = useGame();
  const today = todayKey();
  const count = progress.dailyDate === today ? progress.dailyCount : 0;
  const claimed = progress.dailyDate === today && progress.dailyClaimed;
  return (
    <div className="page">
      <Hud />
      <div className="play-top"><Back /><h2>Today's bake</h2></div>
      <section className="card">
        <h3>{count}/3 problems today</h3>
        <p>Any mode counts. Three bakes earn 20 bonus coins. Your streak is {progress.streak}.</p>
        <div className="meter"><span style={{ width: `${Math.min(100, (count / 3) * 100)}%` }} /></div>
        <button type="button" className="btn" disabled={count < 3 || claimed} onClick={claimDaily}>
          {claimed ? "Coins collected" : count < 3 ? "Keep baking" : "Collect 20 coins"}
        </button>
      </section>
    </div>
  );
}

export function ShopScreen() {
  const { progress, buyDecor } = useGame();
  const [note, setNote] = useState("");
  return (
    <div className="page">
      <Hud />
      <div className="play-top"><Back /><h2>Rescue shop</h2></div>
      <p>Friends are rescued by learning, never bought. Coins dress up the bakery. You have {progress.coins}.</p>
      {note && <p className="hint-line">{note}</p>}
      <div className="friend-grid">
        {DECOR.map((item) => {
          const owned = progress.decor.includes(item.id);
          return (
            <article key={item.id} className="card">
              <DecorArt id={item.id} />
              <strong>{item.name}</strong>
              <small>{item.blurb}</small>
              <button
                type="button"
                className="btn tiny"
                disabled={owned}
                onClick={() => {
                  const result = buyDecor(item.id);
                  if (result === "ok") {
                    playCorrect();
                    setNote(`${item.name} is on the shelf.`);
                  } else if (result === "poor") {
                    playSoft();
                    setNote("A few more coins from baking will do it.");
                  }
                }}
              >
                {owned ? "Yours" : `${item.cost} coins`}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function SettingsScreen() {
  const game = useGame();
  const [confirmUpdate, setConfirmUpdate] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  async function openUpdate() {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (cap?.isNativePlatform?.()) {
      const { registerPlugin } = await import("@capacitor/core");
      const Update = registerPlugin<{ open: (opts: { url: string }) => Promise<void> }>("Update");
      await Update.open({ url: UPDATE_URL });
      return;
    }
    window.open(UPDATE_URL, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="page">
      <div className="play-top"><Back /><h2>Grown-up corner</h2></div>
      <section className="card">
        <p>Version {APP_VERSION_NAME} ({APP_VERSION_CODE})</p>
        <button type="button" className="btn cream" onClick={game.toggleSound}>{game.progress.sound ? "Sound on" : "Sound off"}</button>
        <button type="button" className="btn cream" onClick={game.togglePractice}>
          {game.progress.practice ? "Practice mode (no hearts)" : "Star challenge (3 hearts)"}
        </button>
      </section>
      <section className="card">
        <h3>Check for update</h3>
        <p>This does nothing until a grown-up taps it. Then it opens the browser to download the newest install file. Saved progress stays on this device. The game does not check the internet by itself.</p>
        {!confirmUpdate ? (
          <button type="button" className="btn" onClick={() => setConfirmUpdate(true)}>Check for update</button>
        ) : (
          <div className="stack">
            <p>Open the download page now?</p>
            <button type="button" className="btn" onClick={() => void openUpdate()}>Open download</button>
            <button type="button" className="texty" onClick={() => setConfirmUpdate(false)}>Not now</button>
          </div>
        )}
      </section>
      <section className="card">
        <h3>Start over</h3>
        {!confirmReset ? (
          <button type="button" className="btn cream" onClick={() => setConfirmReset(true)}>Reset this bakery</button>
        ) : (
          <div className="stack">
            <p>This clears coins, stars, and rescued friends on this device.</p>
            <button type="button" className="btn" onClick={game.resetProgress}>Yes, start over</button>
            <button type="button" className="texty" onClick={() => setConfirmReset(false)}>Keep everything</button>
          </div>
        )}
      </section>
    </div>
  );
}
