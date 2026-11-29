import { useMemo, useState } from "react";
import { Cookie, Pet } from "../components/Art";
import { Back } from "../components/Chrome";
import { NumberPad } from "../components/NumberPad";
import { useGame, type Miss } from "../game";
import { playCorrect, playSoft } from "../lib/audio";
import { buildDivision, countWord, workedLines } from "../lib/division";
import { buildQuiz, type QuizQuestion } from "../lib/problems";

export function QuizScreen() {
  const game = useGame();
  const questions = useMemo(() => buildQuiz(game.progress.solved.quiz + 1, game.progress.level), [game.progress.solved.quiz, game.progress.level]);
  const [index, setIndex] = useState(0);
  const [entry, setEntry] = useState("");
  const [part, setPart] = useState<"main" | "rem">("main");
  const [quotient, setQuotient] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [misses, setMisses] = useState<Miss[]>([]);
  const q = questions[index];
  const done = index >= questions.length;

  function expectedLength(question: QuizQuestion, which: "main" | "rem") {
    if (question.type === "div" && which === "rem") return String(question.remainder).length;
    if (question.type === "div") return String(question.quotient).length;
    return String(question.answer).length;
  }

  function finishQuestion(ok: boolean, yours: string, question: QuizQuestion) {
    if (ok) {
      playCorrect();
      setCorrect((n) => n + 1);
    } else {
      playSoft();
      const lines = question.type === "div" ? workedLines(buildDivision(question.dividend, question.divisor)) : explain(question);
      setMisses((list) => [
        ...list,
        {
          prompt: question.prompt,
          yours,
          correct: correctText(question),
          lines,
          dividend: question.type === "div" ? question.dividend : undefined,
          divisor: question.type === "div" ? question.divisor : undefined,
        },
      ]);
    }
    setEntry("");
    setPart("main");
    setQuotient(null);
    setIndex((n) => n + 1);
  }

  function submit(raw: number) {
    if (!q) return;
    if (q.type === "div" && q.remainder > 0 && part === "main") {
      setQuotient(raw);
      setEntry("");
      setPart("rem");
      return;
    }
    if (q.type === "div" && q.remainder > 0) {
      const ok = quotient === q.quotient && raw === q.remainder;
      finishQuestion(ok, `${quotient ?? "?"} R ${raw}`, q);
      return;
    }
    if (q.type === "div") {
      finishQuestion(raw === q.quotient, String(raw), q);
      return;
    }
    finishQuestion(raw === q.answer, String(raw), q);
  }

  if (done) {
    return (
      <div className="play">
        <div className="play-top"><Back /><h2>Quiz</h2></div>
        <div className="equation-card">
          <p className="equation" data-score={`${correct}/${questions.length}`}>{correct} of {questions.length}</p>
          <p>{correct === questions.length ? "The whole bakery is cheering." : "We'll look at any tricky ones on the next screen."}</p>
          <button
            type="button"
            className="btn"
            onClick={() =>
              game.completeRound({
                mode: "quiz",
                mistakes: questions.length - correct,
                helpUsed: false,
                equation: `Quiz ${correct}/${questions.length}`,
                quizCorrect: correct,
                quizTotal: questions.length,
                misses,
              })
            }
          >
            See the score
          </button>
        </div>
      </div>
    );
  }

  const prompt = q.type === "div" && q.remainder > 0 && part === "rem" ? "How many are left over?" : q.prompt;

  return (
    <div className="play quiz">
      <div className="play-top">
        <Back />
        <h2>Quiz {index + 1}/{questions.length}</h2>
      </div>
      <p className="prompt" data-prompt>{prompt}</p>
      <QuizArt question={q} />
      {q.type === "div" && (
        <p className="mini-problem" data-divisor={q.divisor} data-dividend={q.dividend}>
          <span>{q.divisor}</span>
          <span className="mini-bracket">{q.dividend}</span>
          {part === "rem" && <span> so far {quotient}</span>}
        </p>
      )}
      <NumberPad
        entry={entry}
        onDigit={(d) => {
          const shown = (entry + d).slice(0, 2);
          setEntry(shown);
          if (shown.length >= expectedLength(q, part)) submit(Number(shown));
        }}
        onErase={() => setEntry((e) => e.slice(0, -1))}
        onCheck={() => entry !== "" && submit(Number(entry))}
        showCheck
      />
    </div>
  );
}

function QuizArt({ question }: { question: QuizQuestion }) {
  if (question.type === "share" || question.type === "leftover") {
    return (
      <div className="quiz-art">
        <div className="groups">
          {Array.from({ length: Math.min(question.cookies, 16) }, (_, i) => <Cookie key={i} tiny />)}
        </div>
        <div className="plates mini">
          {Array.from({ length: question.puppies }, (_, i) => <Pet key={i} id={i % 2 ? "patches" : "biscuit"} />)}
        </div>
      </div>
    );
  }
  if (question.type === "mul") {
    return (
      <div className="groups">
        {Array.from({ length: question.a }, (_, row) => (
          <div key={row} className="group-row">
            {Array.from({ length: question.b }, (_, col) => <Cookie key={col} tiny />)}
          </div>
        ))}
      </div>
    );
  }
  if (question.type === "sub") {
    return (
      <div className="groups">
        {Array.from({ length: question.a }, (_, i) => (
          <span key={i} className={i >= question.a - question.b ? "eaten" : ""}><Cookie tiny /></span>
        ))}
      </div>
    );
  }
  return null;
}

function correctText(q: QuizQuestion): string {
  if (q.type === "div") return q.remainder ? `${q.quotient} R ${q.remainder}` : String(q.quotient);
  return String(q.answer);
}

function explain(q: QuizQuestion): string[] {
  if (q.type === "share") return [`${countWord(q.cookies, "cookie")} shared with ${countWord(q.puppies, "puppy")}.`, `${q.cookies} ÷ ${q.puppies} = ${q.answer}.`, `Each puppy gets ${q.answer}.`];
  if (q.type === "leftover") {
    const each = Math.floor(q.cookies / q.puppies);
    return [`Each puppy can get ${each}.`, `${q.cookies} ÷ ${q.puppies} = ${each} R ${q.answer}.`, `${q.answer} left over.`];
  }
  if (q.type === "mul") return [`${q.a} groups of ${q.b}.`, `${q.a} × ${q.b} = ${q.answer}.`];
  if (q.type === "sub") return [`Start with ${q.a} and take away ${q.b}.`, `${q.a} − ${q.b} = ${q.answer}.`];
  return [];
}
