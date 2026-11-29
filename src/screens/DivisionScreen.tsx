import { useEffect, useMemo, useRef, useState } from "react";
import { DivisionBoard, type Pulse } from "../components/DivisionBoard";
import { CookieStory } from "../components/CookieStory";
import { Back } from "../components/Chrome";
import { NumberPad } from "../components/NumberPad";
import { useGame } from "../game";
import { playCorrect, playSoft } from "../lib/audio";
import { boardAfter, buildDivision, equationOf, type MacroStep, type Problem } from "../lib/division";
import { divisionProblem } from "../lib/problems";

const TRACK = [
  { kind: "divide", label: "Divide" },
  { kind: "multiply", label: "Multiply" },
  { kind: "subtract", label: "Subtract" },
  { kind: "bringDown", label: "Bring Down" },
] as const;

function forcedProblem(): Problem | null {
  if (!import.meta.env.DEV) return null;
  const raw = new URLSearchParams(location.search).get("div");
  if (!raw || !/^\d+\/\d+$/.test(raw)) return null;
  const [a, b] = raw.split("/").map(Number);
  if (!a || !b) return null;
  return buildDivision(a, b);
}

function lineSpanOf(step: MacroStep): [number, number] | null {
  const line = step.reveals.find((r) => r.op === "line");
  if (!line || line.op !== "line") return null;
  return [line.from, line.to];
}

export function DivisionScreen() {
  const game = useGame();
  const guided = game.tutor === "oven";
  const problem = useMemo(() => {
    if (guided) return buildDivision(24, 2);
    return forcedProblem() ?? divisionProblem(game.progress.solved.division, game.progress.level);
    // The problem stays put for this visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guided]);

  const [index, setIndex] = useState(0);
  const [entry, setEntry] = useState("");
  const [misses, setMisses] = useState(0);
  const [totalMisses, setTotalMisses] = useState(0);
  const [helpUsed, setHelpUsed] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [phase, setPhase] = useState<"intro" | "ask" | "note" | "done">(guided ? "intro" : "ask");
  const [note, setNote] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [shake, setShake] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const step = problem.steps[index];
  const board = boardAfter(problem, phase === "done" ? problem.steps.length : index);
  const finished = phase === "done";

  function advance(from: number) {
    const next = from + 1;
    if (next >= problem.steps.length) {
      setIndex(next);
      setPhase("done");
      return;
    }
    setIndex(next);
    setPhase("ask");
    setEntry("");
    setMisses(0);
    setHintLevel(0);
    setShowAnswer(false);
  }

  function succeed(current: MacroStep, at: number) {
    playCorrect();
    setNote(current.success);
    setEntry("");
    if (current.needsTap) {
      setPhase("note");
      return;
    }
    setPhase("note");
    timer.current = window.setTimeout(() => advance(at), 700);
  }

  function submit(raw: number) {
    if (!step || phase !== "ask") return;
    if (raw === step.answer) {
      succeed(step, index);
      return;
    }
    playSoft();
    setShake(true);
    window.setTimeout(() => setShake(false), 350);
    setEntry("");
    const attempt = misses + 1;
    setMisses(attempt);
    setTotalMisses((n) => n + 1);
    setHintLevel(attempt);
    if (!game.progress.practice && !guided) {
      const left = hearts - 1;
      setHearts(left);
      if (left <= 0) {
        game.snack("division");
        return;
      }
    } else if (attempt >= 3) {
      setHelpUsed(true);
      setShowAnswer(true);
    }
  }

  function onDigit(d: string) {
    if (!step || phase !== "ask" || showAnswer) return;
    const shown = (entry + d).slice(0, 2);
    setEntry(shown);
    if (shown.length >= String(step.answer).length) submit(Number(shown));
  }

  const ghosts: Array<"product" | "line" | "diff"> =
    !step || finished || phase === "intro" ? [] : step.kind === "multiply" ? ["product"] : step.kind === "subtract" ? ["line", "diff"] : [];

  const pulse: Pulse | null =
    !step || finished || phase === "intro"
      ? null
      : {
          area: step.kind === "remainder" ? "remainder" : step.targets[0]?.area ?? "quotient",
          cols: step.targets.map((t) => t.col),
        };

  const hint =
    !step ? "" : hintLevel >= 2 ? step.hint2 : hintLevel === 1 ? step.hint : "";

  const owl =
    phase === "intro"
      ? "The 2 on the left is the divisor: 2 puppies. 24 sits under the line: the cookies. The answer goes on top, one digit at a time. We'll do Divide, Multiply, Subtract, then Bring Down."
      : phase === "note"
        ? note
        : finished
          ? `${equationOf(problem)}. Every step has a home on the paper.`
          : `${guided ? guideLine(step) : ""} ${step?.prompt ?? ""}`.trim();

  return (
    <div className="play division">
      <div className="play-top">
        <Back />
        <h2>Oven Rush</h2>
        {!game.progress.practice && !guided && <span className="hearts" data-hearts={hearts}>{"♥".repeat(hearts)}{"♡".repeat(Math.max(0, 3 - hearts))}</span>}
        {game.progress.practice && <span className="practice-flag">Practice</span>}
      </div>
      <ol className="tracker">
        {TRACK.map((item) => (
          <li key={item.kind} className={!finished && step?.kind === item.kind ? "on" : ""}>
            {item.label}
          </li>
        ))}
      </ol>
      <div className={shake ? "board-wrap shake" : "board-wrap"}>
        <DivisionBoard
          board={board}
          divisor={problem.divisor}
          pulse={pulse}
          ghosts={ghosts}
          lineSpan={step && step.kind === "subtract" ? lineSpanOf(step) : null}
          bringFrom={step?.kind === "bringDown" ? step.targets[0]?.col : null}
        />
      </div>
      <div className="owl-row" data-step={step?.kind ?? "done"} data-step-index={finished ? "done" : String(index)} data-prompt={owl}>
        <p>{owl}</p>
      </div>
      {step && phase === "ask" && <CookieStory visual={step.visual} grouped={hintLevel > 0} />}
      {hint && phase === "ask" && <p className="hint-line">{hint}</p>}
      {showAnswer && step && (
        <button type="button" className="btn" onClick={() => { setHelpUsed(true); succeed(step, index); }}>
          Place {step.answer}
        </button>
      )}
      {phase === "intro" && (
        <button type="button" className="btn" onClick={() => setPhase("ask")}>I'm ready</button>
      )}
      {phase === "note" && step?.needsTap && (
        <button type="button" className="btn" onClick={() => advance(index)}>Look at both digits</button>
      )}
      {phase === "ask" && step && !showAnswer && (
        <NumberPad
          entry={entry}
          glow={guided ? String(step.answer)[entry.length] ?? null : null}
          onDigit={onDigit}
          onErase={() => setEntry((e) => e.slice(0, -1))}
          onCheck={() => entry && submit(Number(entry))}
          showCheck={step.kind === "multiply"}
        />
      )}
      {finished && (
        <div className="equation-card">
          <p className="equation" data-equation={equationOf(problem)}>{equationOf(problem)}</p>
          {guided ? (
            <button type="button" className="btn" onClick={() => game.finishTutorial(totalMisses)}>Meet a new friend</button>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={() => game.completeRound({ mode: "division", mistakes: totalMisses, helpUsed, equation: equationOf(problem) })}
            >
              Celebrate
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function guideLine(step: MacroStep | undefined): string {
  if (!step) return "";
  if (step.kind === "divide" && step.skipWrite) return "Ask: can a group fit in this digit?";
  if (step.kind === "divide") return "Write the answer above that digit.";
  if (step.kind === "multiply") return "Write the product underneath.";
  if (step.kind === "subtract") return "The line means take away.";
  if (step.kind === "bringDown") return "Follow the arrow.";
  return "The leftover becomes the remainder.";
}
