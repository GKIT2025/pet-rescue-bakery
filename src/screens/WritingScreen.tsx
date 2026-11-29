import { useEffect, useMemo, useRef, useState } from "react";
import { ChalkPad } from "../components/ChalkPad";
import { DivisionBoard, type Pulse } from "../components/DivisionBoard";
import { Back } from "../components/Chrome";
import { useGame } from "../game";
import { playCorrect, playSoft } from "../lib/audio";
import { boardAfterMarks, buildDivision, equationOf, writingMarks, type Reveal, type WriteMark } from "../lib/division";
import type { Judge } from "../lib/digits";
import { divisionProblem } from "../lib/problems";

function forced() {
  if (!import.meta.env.DEV) return null;
  const raw = new URLSearchParams(location.search).get("div");
  if (!raw || !/^\d+\/\d+$/.test(raw)) return null;
  const [a, b] = raw.split("/").map(Number);
  if (!a || !b) return null;
  return buildDivision(a, b);
}

function pulseFor(mark: WriteMark): { pulse: Pulse; ghosts: Array<"product" | "line" | "diff">; lineSpan: [number, number] | null } {
  const rev: Reveal = mark.reveal;
  if (rev.op === "q") return { pulse: { area: "quotient", cols: [rev.col] }, ghosts: [], lineSpan: null };
  if (rev.op === "prod-start") return { pulse: { area: "product", cols: [rev.col] }, ghosts: ["product"], lineSpan: null };
  if (rev.op === "prod-digit") return { pulse: { area: "product", cols: [rev.col], rowId: `prod-${rev.row}` }, ghosts: [], lineSpan: null };
  if (rev.op === "line") return { pulse: { area: "line", cols: [rev.from, rev.to] }, ghosts: ["line"], lineSpan: [rev.from, rev.to] };
  if (rev.op === "diff") return { pulse: { area: "diff", cols: [rev.col] }, ghosts: ["diff"], lineSpan: null };
  if (rev.op === "bring") return { pulse: { area: "bring", cols: [rev.col], rowId: `diff-${rev.row}` }, ghosts: [], lineSpan: null };
  if (rev.op === "rem") return { pulse: { area: "remainder", cols: [0] }, ghosts: [], lineSpan: null };
  return { pulse: { area: "scratch", cols: [0] }, ghosts: [], lineSpan: null };
}

export function WritingScreen() {
  const game = useGame();
  const problem = useMemo(
    () => forced() ?? divisionProblem(game.progress.solved.writing, game.progress.level),
    // One problem per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const marks = useMemo(() => writingMarks(problem), [problem]);
  const [index, setIndex] = useState(0);
  const [showDots, setShowDots] = useState(false);
  const [note, setNote] = useState("Write in the glowing spot. Wipe and try again any time.");
  const [padKey, setPadKey] = useState(0);
  const [misses, setMisses] = useState(0);
  const [helpUsed, setHelpUsed] = useState(false);
  const [hearts, setHearts] = useState(3);
  const [done, setDone] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    busy.current = false;
  }, [index, done]);

  const mark = marks[index];
  const board = boardAfterMarks(problem, marks, done ? marks.length : index);
  const slot = mark && !mark.scratch ? pulseFor(mark) : null;

  function onResult(judge: Judge) {
    if (!mark || done || busy.current) return;
    if (judge === "accept") {
      busy.current = true;
      playCorrect();
      setShowDots(false);
      setNote(mark.scratch ? "We don't write that zero in front." : "Nice chalk.");
      setPadKey((k) => k + 1);
      if (index + 1 >= marks.length) setDone(true);
      else setIndex((n) => n + 1);
      return;
    }
    playSoft();
    const next = misses + 1;
    setMisses(next);
    setShowDots(true);
    setPadKey((k) => k + 1);
    setNote(judge === "wrong" ? "That looks like a different number. Trace the dots this time." : "Trace the dotted chalk slowly.");
    if (!game.progress.practice) {
      const left = hearts - 1;
      setHearts(left);
      if (left <= 0) game.snack("writing");
    }
  }

  return (
    <div className="play writing">
      <div className="play-top">
        <Back />
        <h2>Chalk Time</h2>
        {!game.progress.practice && <span className="hearts">{"♥".repeat(hearts)}</span>}
      </div>
      <div className="chalkboard">
        <DivisionBoard
          board={board}
          divisor={problem.divisor}
          chalk
          pulse={done ? null : slot?.pulse}
          ghosts={done ? [] : slot?.ghosts}
          lineSpan={slot?.lineSpan}
          bringFrom={mark && !done && mark.reveal.op === "bring" ? mark.reveal.col : null}
        />
        {!done && mark && <p className="chalk-prompt" data-prompt>{mark.prompt}</p>}
        {done && <p className="equation" data-equation={equationOf(problem)}>{equationOf(problem)}</p>}
      </div>
      <p className="hint-line">{note}</p>
      {!done && mark && (
        <>
          <ChalkPad key={padKey} expected={mark.expected} showDots={showDots || mark.expected === "line"} onResult={onResult} />
          {!showDots && mark.expected !== "line" && (
            <button type="button" className="texty" onClick={() => { setShowDots(true); setHelpUsed(true); }}>
              Show the dots
            </button>
          )}
        </>
      )}
      {done && (
        <button
          type="button"
          className="btn"
          onClick={() => game.completeRound({ mode: "writing", mistakes: misses, helpUsed, equation: equationOf(problem) })}
        >
          Celebrate
        </button>
      )}
    </div>
  );
}
