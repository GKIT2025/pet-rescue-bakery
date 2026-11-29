import { useState } from "react";
import { Baker, ChefOwl, Pet } from "../components/Art";
import { Coach, Hud } from "../components/Chrome";
import { useGame } from "../game";
import { ANIMALS, nextAnimalGoal } from "../lib/catalog";

export function HomeScreen() {
  const { progress, tutor, setTutor, go, setName, startTutorial } = useGame();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(progress.playerName);
  const goal = nextAnimalGoal(progress.stars, progress.animals);
  const friends = ANIMALS.filter((a) => progress.animals.includes(a.id));

  return (
    <div className="home">
      <Hud />
      <h1 className="logo">
        <span className="pet">Pet</span> <span className="rescue">Rescue</span>
        <span className="bakery">Bakery</span>
      </h1>
      <button
        type="button"
        className={`sign ${tutor === "sign" ? "ring" : ""}`}
        data-coach="sign"
        onClick={() => {
          setDraft(progress.playerName);
          setEditing(true);
        }}
      >
        {progress.playerName}'s Bakery
      </button>
      <section className={`shelter ${tutor === "shelter" ? "ring" : ""}`} data-coach="shelter">
        <div className="shelter-banner">Rescued friends</div>
        <div className="wood-arch">
          {friends.map((animal) => (
            <button key={animal.id} type="button" className="friend" onClick={() => go("shelter")}>
              <Pet id={animal.id} />
              <span>{animal.name}</span>
            </button>
          ))}
          {friends.length < 4 &&
            Array.from({ length: Math.min(3, 4 - friends.length) }, (_, i) => (
              <div key={i} className="friend locked">
                <span className="q">?</span>
              </div>
            ))}
        </div>
        <div className="decor-row">
          {progress.decor.includes("flower") && <span>🌸</span>}
          {progress.decor.includes("bell") && <span>🔔</span>}
          {progress.decor.includes("banner") && <span>🎉</span>}
        </div>
      </section>
      <div className="side-notes">
        <div className="heart-note">Kindness bakes happiness</div>
        <div className="special">Today's special: Love &amp; cookies</div>
      </div>
      <div className="modes">
        <button type="button" className={`mode pink ${tutor === "tap-share" ? "ring" : ""}`} data-mode="sharing" onClick={() => { if (tutor === "tap-share") setTutor("sharing"); go("sharing"); }}>
          <span className="mode-art"><Pet id="biscuit" /></span>
          <span><strong>Treat Sharing</strong><small>Fair shares</small></span>
        </button>
        <button type="button" className="mode orange" data-mode="division" onClick={() => go("division")}>
          <span className="mode-art oven">🍪</span>
          <span><strong>Oven Rush</strong><small>Long division</small></span>
        </button>
        <button type="button" className="mode blue" data-mode="warmup" onClick={() => go("warmup")}>
          <span className="mode-art">🧮</span>
          <span><strong>Warm-up</strong><small>Times &amp; minus</small></span>
        </button>
        <button type="button" className="mode purple" data-mode="writing" onClick={() => go("writing")}>
          <span className="mode-art">✏️</span>
          <span><strong>Chalk Time</strong><small>Write it out</small></span>
        </button>
      </div>
      <div className="home-row">
        <div className="maya">
          <Baker />
          <div>
            <strong>{progress.playerName}</strong>
            <small>Little baker, big heart!</small>
          </div>
        </div>
        <button type="button" className="goal" onClick={() => go("shelter")}>
          <strong>{goal ? `${goal.remaining} stars to meet ${goal.animal.name}` : "The shelter is full of friends"}</strong>
        </button>
        <button type="button" className="shop-fab" onClick={() => go("shop")}>
          Shop
        </button>
      </div>
      <div className="home-links">
        <button type="button" className="btn green" data-mode="quiz" onClick={() => go("quiz")}>Bakery Quiz</button>
        <button type="button" className="btn cream" onClick={() => startTutorial(true)}>How to Play</button>
      </div>
      {tutor === "welcome" && (
        <Coach
          text={`Hi, I'm Chef Hoot. We'll rescue pets by sharing treats and learning division. This bakery belongs to ${progress.playerName}.`}
          onNext={() => setTutor("sign")}
        />
      )}
      {tutor === "sign" && (
        <Coach text="Tap the wooden sign any time to change the name on your bakery." onNext={() => setTutor("shelter")} />
      )}
      {tutor === "shelter" && (
        <Coach text="Rescued friends live in the nook. Biscuit is already here. Solve problems to welcome more." onNext={() => setTutor("tap-share")} />
      )}
      {tutor === "tap-share" && (
        <Coach hideNext text="Tap Treat Sharing. We'll give 4 cookies to 2 puppies, one cookie at a time." />
      )}
      {tutor === "more" && (
        <Coach
          text="Oven Rush writes the steps. Chalk Time lets you write them with your finger. Warm-up is times and take-away. The Bakery Quiz mixes a little of each. You can replay this from How to Play."
          nextLabel="Let's bake"
          onNext={() => setTutor(null)}
        />
      )}
      {editing && (
        <div className="modal">
          <form
            className="sheet"
            onSubmit={(event) => {
              event.preventDefault();
              setName(draft);
              setEditing(false);
            }}
          >
            <ChefOwl mood="happy" />
            <h2>Name your bakery</h2>
            <input value={draft} maxLength={12} onChange={(event) => setDraft(event.target.value)} autoFocus />
            <div className="chips">
              {["Maya", "Lia", "Nora", "Sam"].map((name) => (
                <button key={name} type="button" onClick={() => setDraft(name)}>{name}</button>
              ))}
            </div>
            <button className="btn" type="submit">Save</button>
          </form>
        </div>
      )}
    </div>
  );
}
