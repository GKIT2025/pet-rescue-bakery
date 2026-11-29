import { useState } from "react";
import { Cookie } from "../components/Art";
import { Back } from "../components/Chrome";
import { NumberPad } from "../components/NumberPad";
import { useGame } from "../game";
import { playCorrect, playSoft } from "../lib/audio";
import { warmupProblem, type Warmup } from "../lib/problems";

export function WarmupScreen() {
  const game = useGame();
  const [round] = useState<Warmup[]>(() =>
    Array.from({ length: 4 }, (_, i) => warmupProblem(game.progress.solved.warmup * 4 + i, game.progress.level)),
  );
  const [index, setIndex] = useState(0);
  const [entry, setEntry] = useState("");
  const [misses, setMisses] = useState(0);
  const [hint, setHint] = useState("");
  const [hearts, setHearts] = useState(3);
  const item = round[index];
  const done = index >= round.length;

  function submit(raw: number) {
    if (!item) return;
    if (raw === item.answer) {
      playCorrect();
      setEntry("");
      setHint("");
      setIndex((n) => n + 1);
      return;
    }
    playSoft();
    setEntry("");
    setMisses((n) => n + 1);
    setHint(item.kind === "mul" ? `Count ${item.a} groups of ${item.b}.` : `Start at ${item.a} and hop back ${item.b}.`);
    if (!game.progress.practice) {
      setHearts((h) => {
        if (h - 1 <= 0) game.snack("warmup");
        return h - 1;
      });
    }
  }

  if (done) {
    return (
      <div className="play">
        <div className="play-top"><Back /><h2>Warm-up</h2></div>
        <div className="equation-card">
          <p>Four facts, warm and ready.</p>
          <button
            type="button"
            className="btn"
            onClick={() => game.completeRound({ mode: "warmup", mistakes: misses, helpUsed: false, equation: "Warm-up mix" })}
          >
            Collect stars
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="play warmup">
      <div className="play-top">
        <Back />
        <h2>Warm-up {index + 1}/4</h2>
        {!game.progress.practice && <span className="hearts">{"♥".repeat(Math.max(hearts, 0))}</span>}
      </div>
      <p className="prompt" data-prompt>{item.prompt}</p>
      {item.kind === "mul" ? (
        <div className="groups" data-groups={item.a}>
          {Array.from({ length: item.a }, (_, row) => (
            <div key={row} className="group-row">
              {Array.from({ length: item.b }, (_, col) => <Cookie key={col} tiny />)}
            </div>
          ))}
        </div>
      ) : (
        <div className="groups">
          {Array.from({ length: item.a }, (_, i) => (
            <span key={i} className={i >= item.a - item.b ? "eaten" : ""}>
              <Cookie tiny />
            </span>
          ))}
        </div>
      )}
      {hint && <p className="hint-line">{hint}</p>}
      <NumberPad
        entry={entry}
        onDigit={(d) => {
          const shown = (entry + d).slice(0, 2);
          setEntry(shown);
          if (shown.length >= String(item.answer).length) submit(Number(shown));
        }}
        onErase={() => setEntry((e) => e.slice(0, -1))}
        onCheck={() => entry && submit(Number(entry))}
        showCheck={item.answer >= 10}
      />
    </div>
  );
}
