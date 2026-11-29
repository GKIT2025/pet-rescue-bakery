import { ChefOwl, Pet, Star, StickerArt } from "../components/Art";
import { DivisionBoard } from "../components/DivisionBoard";
import { useGame, type ScreenName } from "../game";
import { ANIMALS } from "../lib/catalog";
import { boardAfter, buildDivision } from "../lib/division";

const BITS = ["#ff8fab", "#ffd54f", "#b388ff", "#81c784", "#64b5f6", "#ffb74d"];

export function RewardScreen() {
  const game = useGame();
  const reward = game.reward;
  if (!reward) return null;
  const animal = ANIMALS.find((a) => a.id === reward.animalId);
  const again: ScreenName =
    reward.mode === "sharing" ? "sharing" :
    reward.mode === "division" ? "division" :
    reward.mode === "writing" ? "writing" :
    reward.mode === "warmup" ? "warmup" :
    reward.mode === "quiz" ? "quiz" : "home";

  return (
    <div className="reward">
      <div className="confetti" aria-hidden>
        {BITS.concat(BITS, BITS, BITS, BITS, BITS).map((color, i) => (
          <i key={i} style={{ background: color, left: `${(i * 17) % 100}%`, animationDelay: `${(i % 10) * 0.08}s` }} />
        ))}
      </div>
      <ChefOwl mood="cheer" />
      <h2>Great job!</h2>
      <p className="equation">{reward.equation}</p>
      {reward.quizTotal != null && <p className="score">{reward.quizCorrect} of {reward.quizTotal}</p>}
      <div className="star-row">
        {[0, 1, 2].map((i) => <Star key={i} filled={i < reward.stars} />)}
      </div>
      {animal && (
        <div className="unlock">
          <Pet id={animal.id} />
          <div>
            <p>New friend unlocked:</p>
            <strong>{animal.name}!</strong>
            <small>{animal.blurb}</small>
          </div>
        </div>
      )}
      {reward.replayFriend && <p>Whiskers is already home. Here's a little tip for the jar.</p>}
      {reward.stickerId && (
        <p className="sticker-pop"><StickerArt id={reward.stickerId} /> A new sticker for your bakebook.</p>
      )}
      <p className="coins-pop">+{reward.coins} coins</p>
      {reward.misses && reward.misses.length > 0 && (
        <div className="review">
          <h3>Let's peek at the tricky ones</h3>
          {reward.misses.map((miss) => (
            <article key={miss.prompt}>
              <p>{miss.prompt}</p>
              <p>You said {miss.yours}. It works out to {miss.correct}.</p>
              {miss.dividend != null && miss.divisor != null && (
                <DivisionBoard
                  board={boardAfter(buildDivision(miss.dividend, miss.divisor), buildDivision(miss.dividend, miss.divisor).steps.length)}
                  divisor={miss.divisor}
                />
              )}
              <ul>
                {miss.lines.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </article>
          ))}
        </div>
      )}
      <button
        type="button"
        className="btn green"
        onClick={() => {
          if (reward.tutorial) {
            game.setTutor("more");
            game.go("home");
            return;
          }
          game.go(again);
        }}
      >
        {reward.tutorial ? "Back to the bakery" : reward.mode === "quiz" ? "Another quiz" : "Next round"}
      </button>
      {!reward.tutorial && (
        <button type="button" className="texty" onClick={() => game.go("home")}>Home</button>
      )}
      <p className="thanks">Thanks for playing!</p>
    </div>
  );
}

export function SnackScreen() {
  const game = useGame();
  return (
    <div className="reward snack">
      <ChefOwl mood="think" />
      <h2>Snack break</h2>
      <p>The puppies still love you. Nothing is lost. Practice mode keeps every heart safe while you learn the steps.</p>
      <button
        type="button"
        className="btn"
        onClick={() => {
          if (!game.progress.practice) game.togglePractice();
          game.go(game.snackFrom);
        }}
      >
        Practice this
      </button>
      <button type="button" className="texty" onClick={() => game.go("home")}>Home</button>
    </div>
  );
}
