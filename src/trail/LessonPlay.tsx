import { useEffect, useMemo, useRef, useState } from "react";
import { DivisionBoard, type Pulse } from "../components/DivisionBoard";
import { boardAfter } from "../lib/division";
import { playCelebrate, playCorrect, playSoft, playTap } from "../lib/audio";
import { starsFor } from "./logic";
import { BigPet, Confetti, Dragon, GoldStar, Scene } from "./look";
import {
  TUTORIAL,
  actionLabel,
  checkLine,
  dealDone,
  emptyDeal,
  equationParts,
  giveOne,
  groupView,
  leftoverNote,
  longDone,
  paperAsks,
  plural,
  problemFor,
  questionLine,
  shareCounts,
  spokenLine,
  splitOf,
  type Deal,
  type Lesson,
  type PaperAsk,
} from "./lesson";

const TRACK: { id: PaperAsk["tracker"]; label: string }[] = [
  { id: "divide", label: "Divide" },
  { id: "multiply", label: "Multiply" },
  { id: "subtract", label: "Subtract" },
  { id: "bringDown", label: "Bring down" },
];

function speak(text: string, on: boolean) {
  if (!on || typeof speechSynthesis === "undefined") return;
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.92;
  utter.pitch = 1.2;
  speechSynthesis.speak(utter);
}

export function LessonPlay({
  lesson,
  sound,
  coins,
  showTips,
  onTipsDone,
  onBack,
  onWin,
  onNext,
}: {
  lesson: Lesson;
  sound: boolean;
  coins: number;
  showTips: boolean;
  onTipsDone: () => void;
  onBack: () => void;
  onWin: (stars: 1 | 2 | 3) => void;
  onNext: () => void;
}) {
  const [tip, setTip] = useState(showTips && lesson.formula ? 0 : -1);
  const [deal, setDeal] = useState<Deal>(emptyDeal);
  const [paperStep, setPaperStep] = useState(0);
  const [note, setNote] = useState("");
  const [streak, setStreak] = useState(0);
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null);
  const misses = useRef(0);
  const won = useRef(false);
  const asks = useMemo(() => (lesson.mode === "long" ? paperAsks(lesson) : []), [lesson]);
  const problem = useMemo(() => (lesson.mode === "long" ? problemFor(lesson) : null), [lesson]);
  const finished = lesson.mode === "long" ? longDone(lesson, paperStep) : dealDone(lesson, deal);
  const ask = !finished && lesson.mode === "long" ? asks[paperStep] : null;

  useEffect(() => {
    if (tip >= 0) speak(TUTORIAL[tip], sound);
  }, [tip, sound]);

  useEffect(() => {
    if (finished && !won.current) {
      won.current = true;
      onWin(starsFor(misses.current));
      playCelebrate();
      speak(spokenLine(lesson), sound);
    }
  }, [finished, lesson, onWin, sound]);

  useEffect(() => {
    if (tip < 0) return;
    const area = ["question", "formula", "cookies", "pets", "button"][tip];
    const el = document.querySelector(`[data-area="${area}"]`);
    if (!el) return;
    const box = el.getBoundingClientRect();
    setHand({ x: box.left + box.width / 2 - 18, y: box.top + 8 });
  }, [tip, lesson.id]);

  function good() {
    setStreak((value) => value + 1);
    setNote("");
    playCorrect();
  }

  function bad() {
    misses.current += 1;
    setStreak(0);
    setNote("Not yet. Try another number.");
    playSoft();
  }

  function onDeal() {
    if (tip >= 0) return;
    playTap();
    setDeal((current) => giveOne(lesson, current));
    good();
  }

  function onChoice(choice: number) {
    if (!ask || ask.answer == null) return;
    if (choice !== ask.answer) {
      bad();
      return;
    }
    good();
    setPaperStep((step) => step + 1);
  }

  function onPaperButton() {
    if (!ask || ask.choices) return;
    playTap();
    good();
    setPaperStep((step) => step + 1);
  }

  const revealed = finished;
  const parts = equationParts(lesson, revealed);
  const { rem } = splitOf(lesson);
  const waitingJar = lesson.mode !== "long" && deal.given >= splitOf(lesson).each * lesson.by && deal.jar < rem;
  const cardTitle = tip >= 0
    ? TUTORIAL[tip]
    : ask
      ? ask.title
      : waitingJar
        ? leftoverNote(lesson)
        : finished
          ? spokenLine(lesson)
          : lesson.formula
            ? "What is the formula?"
            : questionLine(lesson);

  const pulse: Pulse | null = ask && problem
    ? {
        area: problem.steps[ask.stepIndex].targets[0]?.area ?? "quotient",
        cols: problem.steps[ask.stepIndex].targets.map((target) => target.col),
      }
    : null;

  return (
    <div className="lesson" data-level={lesson.id} data-screen="play">
      <Scene name={lesson.scene} />
      <div className="lesson-body">
        <div className="tr-top">
          <button type="button" className="tr-back" aria-label="back" data-back onClick={onBack}>←</button>
          <div className="tr-coins" data-area="coins">Coins: {coins}</div>
          {streak > 0 && <div className="tr-combo">Streak x{streak}</div>}
        </div>

        <section className="q-card" data-area="question">
          <p className="q-why">{lesson.why}</p>
          <h2>{cardTitle}</h2>
          {lesson.formula && tip < 0 && !finished && <p className="q-why">{questionLine(lesson)}</p>}
          {note && <p className="q-note">{note}</p>}
          {lesson.mode === "long" && ask?.tracker && (
            <ol className="tracker">
              {TRACK.map((item) => (
                <li key={item.id} className={ask.tracker === item.id ? "on" : ""}>{item.label}</li>
              ))}
            </ol>
          )}
        </section>

        <section className="formula" data-area="formula" aria-label="formula">
          {parts.map((part, index) => (
            <div key={`${part.text}-${index}`} className="part">
              <b>{part.text}</b>
              {part.label && <small>{part.label}</small>}
            </div>
          ))}
        </section>

        {lesson.mode === "long" && problem && (
          <div className="tr-paper" data-area="paper">
            <p className="tiny-label">Long division paper</p>
            <DivisionBoard board={boardAfter(problem, paperStep)} divisor={lesson.by} pulse={pulse} />
          </div>
        )}

        {finished && (
          <section className="q-card done-card" data-win={spokenLine(lesson)}>
            <Confetti />
            <p className="tr-eq" data-equation={finishedEquation(lesson)}>{finishedEquation(lesson)}</p>
            <p className="check">{checkLine(lesson)}</p>
            {rem > 0 && <p className="q-note">R = left over. {leftoverNote(lesson)}</p>}
            <div className="tr-stars">{[0, 1, 2].map((star) => <GoldStar key={star} delay={star * 0.12} />)}</div>
          </section>
        )}

        <Picture lesson={lesson} deal={deal} />
      </div>

      <div className="lesson-go" data-area="button">
        {tip >= 0 ? (
          <button type="button" className="tr-next" data-action="tip" onClick={() => {
            if (tip >= TUTORIAL.length - 1) {
              setTip(-1);
              setHand(null);
              onTipsDone();
            } else setTip((value) => value + 1);
          }}>
            {tip >= TUTORIAL.length - 1 ? "Start sharing" : "Next tip"}
          </button>
        ) : finished ? (
          <button type="button" className="tr-next" data-action="next" data-next onClick={onNext}>Next</button>
        ) : ask?.choices ? (
          <div className="choice-row">
            <p className="tiny-label">Tap your answer</p>
            <div className="choices">
              {ask.choices.map((choice) => (
                <button key={choice} type="button" className="tr-digit" data-action="choice" data-choice={choice} onClick={() => onChoice(choice)}>
                  {choice}
                </button>
              ))}
            </div>
          </div>
        ) : ask ? (
          <button type="button" className="tr-next" data-action="paper" onClick={onPaperButton}>{ask.button}</button>
        ) : (
          <button type="button" className="tr-next" data-action={waitingJar ? "jar" : "deal"} onClick={onDeal}>
            {actionLabel(lesson, deal)}
          </button>
        )}
      </div>
      {hand && tip >= 0 && <span className="tr-hand" style={{ left: hand.x, top: hand.y }}>👇</span>}
      {lesson.boss && <Dragon cheer={finished} />}
    </div>
  );
}

function finishedEquation(lesson: Lesson): string {
  const { each, rem } = splitOf(lesson);
  return rem ? `${lesson.total} ÷ ${lesson.by} = ${each} R ${rem}` : `${lesson.total} ÷ ${lesson.by} = ${each}`;
}

function Picture({ lesson, deal }: { lesson: Lesson; deal: Deal }) {
  const left = lesson.total - deal.given - deal.jar;
  if (lesson.mode === "long") return <LongPicture lesson={lesson} />;
  if (lesson.visual === "pizza") return <PizzaPicture lesson={lesson} deal={deal} left={left} />;
  if (lesson.mode === "group") return <BoxPicture lesson={lesson} deal={deal} left={left} />;
  return <SharePicture lesson={lesson} deal={deal} left={left} />;
}

function SharePicture({ lesson, deal, left }: { lesson: Lesson; deal: Deal; left: number }) {
  const counts = shareCounts(lesson, deal);
  return (
    <div className="picture">
      <div data-area="cookies">
        <p className="tiny-label">Loose {plural(left, lesson.unit)}</p>
        <div className="dot-row">
          {Array.from({ length: Math.min(left, 12) }, (_, index) => <i key={index} className="tr-dot" />)}
          {left > 12 && <b>+{left - 12}</b>}
        </div>
      </div>
      <div className="pet-row" data-area="pets">
        {counts.map((count, index) => (
          <div key={index} className="pet-slot">
            {lesson.who === "puppy" ? <BigPet id="biscuit" mood={count > 0 ? "happy" : "hungry"} /> : <span className="kid-face">🧒</span>}
            <b>{count}</b>
            <small>{lesson.who[0].toUpperCase()}{lesson.who.slice(1)} {index + 1} plate</small>
          </div>
        ))}
      </div>
      {deal.jar > 0 && <p className="tiny-label">Cookie jar: {plural(deal.jar, lesson.unit)} left over</p>}
    </div>
  );
}

function PizzaPicture({ lesson, deal, left }: { lesson: Lesson; deal: Deal; left: number }) {
  const counts = shareCounts(lesson, deal);
  return (
    <div className="picture">
      <div data-area="cookies">
        <p className="tiny-label">Pizza slices left: {left}</p>
        <Pizza total={lesson.total} left={left} />
      </div>
      <div className="pet-row" data-area="pets">
        {counts.map((count, index) => (
          <div key={index} className="pet-slot">
            <span className="kid-face">🧒</span>
            <b>{count}</b>
            <small>Kid {index + 1} plate</small>
          </div>
        ))}
      </div>
      {deal.jar > 0 && <p className="tiny-label">Leftover slice: {deal.jar}</p>}
    </div>
  );
}

function BoxPicture({ lesson, deal, left }: { lesson: Lesson; deal: Deal; left: number }) {
  const view = groupView(lesson, deal);
  return (
    <div className="picture" data-area="cookies">
      <p className="tiny-label">Loose {plural(left, lesson.unit)}</p>
      <div className="dot-row">{Array.from({ length: Math.min(left, 12) }, (_, index) => <i key={index} className="tr-dot" />)}</div>
      <div className="box-row" data-area="pets">
        {Array.from({ length: view.sealed }, (_, index) => (
          <div key={index} className="box-card">{lesson.who === "box" ? "Cookie box" : lesson.who} ({lesson.by} {lesson.unit}s)<br />{index + 1}</div>
        ))}
        {view.open > 0 && <div className="box-card open">Filling box<br />{view.open} / {lesson.by}</div>}
      </div>
    </div>
  );
}

function LongPicture({ lesson }: { lesson: Lesson }) {
  const boxes = Math.floor(lesson.total / 10);
  const loose = lesson.total % 10;
  return (
    <div className="picture">
      <div data-area="cookies">
        <p className="tiny-label">{plural(lesson.total, "cookie")} = {boxes} boxes + {loose} loose</p>
        <div className="box-row">
          {Array.from({ length: boxes }, (_, index) => (
            <div key={index} className="box-card">Cookie box<br />(10 cookies)</div>
          ))}
          {loose > 0 && <div className="box-card open">Loose cookies<br />{loose}</div>}
        </div>
      </div>
      <p className="tiny-label">{lesson.by} puppy plates</p>
      <div className="pet-row" data-area="pets">
        {Array.from({ length: lesson.by }, (_, index) => (
          <div key={index} className="pet-slot mini">
            <BigPet id="biscuit" mood="hungry" />
            <small>Puppy {index + 1}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function Pizza({ total, left }: { total: number; left: number }) {
  const slices = Array.from({ length: total }, (_, index) => {
    const a0 = (index / total) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((index + 1) / total) * Math.PI * 2 - Math.PI / 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = 50 + Math.cos(a0) * 42;
    const y0 = 50 + Math.sin(a0) * 42;
    const x1 = 50 + Math.cos(a1) * 42;
    const y1 = 50 + Math.sin(a1) * 42;
    const gone = index >= left;
    return <path key={index} d={`M50 50 L ${x0} ${y0} A 42 42 0 ${large} 1 ${x1} ${y1} Z`} fill={gone ? "#f6e7d4" : "#f0b429"} stroke="#8a5a2b" strokeWidth="1.5" />;
  });
  return <svg viewBox="0 0 100 100" className="pizza">{slices}</svg>;
}
