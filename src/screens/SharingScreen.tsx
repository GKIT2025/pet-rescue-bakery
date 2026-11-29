import { useRef, useState, type PointerEvent } from "react";
import { Cookie, Pet } from "../components/Art";
import { Back } from "../components/Chrome";
import { useGame } from "../game";
import { playCorrect, playDrop, playSad, playTap } from "../lib/audio";
import { countWord } from "../lib/division";
import { sharingProblem } from "../lib/problems";

type Place = "basket" | "plate" | "jar";
interface Crumb { id: number; place: Place; plate: number }

export function SharingScreen() {
  const game = useGame();
  const guided = game.tutor === "sharing";
  const problem = guided ? { cookies: 4, puppies: 2 } : sharingProblem(game.progress.solved.sharing, game.progress.level);
  const [crumbs, setCrumbs] = useState<Crumb[]>(() =>
    Array.from({ length: problem.cookies }, (_, id) => ({ id, place: "basket" as Place, plate: -1 })),
  );
  const [selected, setSelected] = useState<number | null>(null);
  const selectedRef = useRef<number | null>(null);
  const [status, setStatus] = useState<"play" | "sad" | "happy">("play");
  const [message, setMessage] = useState(guided ? "Tap a cookie, then tap a plate. Both puppies need the same number." : "Deal the cookies out, one by one.");
  const [bumps, setBumps] = useState(0);
  const drag = useRef<{ id: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);
  const [ghost, setGhost] = useState<{ id: number; x: number; y: number } | null>(null);

  const fair = Math.floor(problem.cookies / problem.puppies);
  const leftover = problem.cookies % problem.puppies;

  function move(id: number, place: Place, plate = -1) {
    setCrumbs((list) => list.map((c) => (c.id === id ? { ...c, place, plate } : c)));
    selectedRef.current = null;
    setSelected(null);
    setStatus("play");
    playDrop();
  }

  function onDown(event: PointerEvent<HTMLButtonElement>, id: number) {
    drag.current = { id, moved: false };
    selectedRef.current = id;
    setSelected(id);
    setGhost({ id, x: event.clientX, y: event.clientY });
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }
  function onMove(event: PointerEvent<HTMLButtonElement>) {
    if (!drag.current) return;
    if (Math.hypot(event.movementX, event.movementY) > 0) drag.current.moved = true;
    setGhost({ id: drag.current.id, x: event.clientX, y: event.clientY });
  }
  function onUp(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    drag.current = null;
    setGhost(null);
    if (!current) return;
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const plateAttr = el?.closest("[data-plate]")?.getAttribute("data-plate");
    if (current.moved) {
      skipClick.current = true;
      if (plateAttr != null) move(current.id, "plate", Number(plateAttr));
      else if (el?.closest("[data-jar]")) move(current.id, "jar");
      else if (el?.closest("[data-basket]")) move(current.id, "basket");
    }
  }

  function pick(event: PointerEvent<HTMLButtonElement> | { stopPropagation: () => void }, id: number) {
    event.stopPropagation();
    if (skipClick.current) {
      skipClick.current = false;
      return;
    }
    selectedRef.current = id;
    setSelected(id);
    playTap();
  }

  function placeSelected(place: Place, plate = -1) {
    const id = selectedRef.current;
    if (id == null) {
      setMessage("Tap a cookie first.");
      return;
    }
    move(id, place, plate);
  }

  function check() {
    const basket = crumbs.filter((c) => c.place === "basket").length;
    if (basket > 0) {
      setMessage("Cookies are still in the basket. Keep sharing.");
      setStatus("play");
      return;
    }
    const counts = Array.from({ length: problem.puppies }, (_, i) => crumbs.filter((c) => c.place === "plate" && c.plate === i).length);
    const jar = crumbs.filter((c) => c.place === "jar").length;
    if (counts.every((n) => n === fair) && jar === leftover) {
      setStatus("happy");
      setMessage(leftover ? `Fair! Each puppy gets ${fair}. ${leftover} in the jar.` : `Fair! Each puppy gets ${fair}.`);
      playCorrect();
    } else {
      setStatus("sad");
      setBumps((n) => n + 1);
      playSad();
      if (!counts.every((n) => n === counts[0])) setMessage("Not fair yet. Each puppy needs the same number. You can move a cookie.");
      else if (jar < leftover) setMessage("Those plates are even, but some leftovers still need the jar.");
      else setMessage("The jar is holding cookies a puppy could eat. Fair shares first.");
    }
  }

  const equation = leftover
    ? `${problem.cookies} ÷ ${problem.puppies} = ${fair} R ${leftover}`
    : `${problem.cookies} ÷ ${problem.puppies} = ${fair}`;

  return (
    <div className="play sharing">
      <div className="play-top">
        <Back />
        <h2>Treat Sharing</h2>
      </div>
      <p className="prompt" data-prompt>
        {countWord(problem.cookies, "cookie")}, {countWord(problem.puppies, "puppy")}. How many each?
      </p>
      <div className={`basket ${selected != null ? "armed" : ""}`} data-basket onClick={(event) => { if ((event.target as HTMLElement).closest(".crumb")) return; placeSelected("basket"); }}>
        <span>Basket</span>
        <div>
          {crumbs.filter((c) => c.place === "basket").map((c) => (
            <button key={c.id} type="button" className={selected === c.id ? "crumb on" : "crumb"} data-cookie={c.id} onPointerDown={(e) => onDown(e, c.id)} onPointerMove={onMove} onPointerUp={onUp} onClick={(e) => pick(e, c.id)}>
              <Cookie />
            </button>
          ))}
        </div>
      </div>
      <div className="plates">
        {Array.from({ length: problem.puppies }, (_, i) => (
          <button key={i} type="button" className="plate" data-plate={i} onClick={(event) => { if ((event.target as HTMLElement).closest(".crumb")) return; placeSelected("plate", i); }}>
            <Pet id={i % 2 === 0 ? "biscuit" : "patches"} mood={status === "sad" ? "sad" : status === "happy" ? "happy" : "idle"} />
            <span className="dish">
              {crumbs.filter((c) => c.place === "plate" && c.plate === i).map((c) => (
                <button key={c.id} type="button" className="crumb" onPointerDown={(e) => onDown(e, c.id)} onPointerMove={onMove} onPointerUp={onUp} onClick={(e) => pick(e, c.id)}>
                  <Cookie tiny />
                </button>
              ))}
            </span>
          </button>
        ))}
      </div>
      <button type="button" className="jar-btn" data-jar onClick={(event) => { if ((event.target as HTMLElement).closest(".crumb")) return; placeSelected("jar"); }}>
        <span>Leftover jar</span>
        <span>
          {crumbs.filter((c) => c.place === "jar").map((c) => (
            <button key={c.id} type="button" className="crumb" onPointerDown={(e) => onDown(e, c.id)} onPointerMove={onMove} onPointerUp={onUp} onClick={(e) => pick(e, c.id)}>
              <Cookie tiny />
            </button>
          ))}
        </span>
      </button>
      <p className={`hint-line ${status}`} data-share-status={status}>{message}</p>
      {status !== "happy" && (
        <button type="button" className="btn" data-check-share onClick={() => { playTap(); check(); }}>
          Are they fair?
        </button>
      )}
      {status === "happy" && (
        <div className="equation-card" data-equation={equation}>
          <p className="equation">{equation}</p>
          <p>Division means fair shares.</p>
          {guided ? (
            <button type="button" className="btn" onClick={() => { game.setTutor("oven"); game.go("division"); }}>
              Write 24 ÷ 2
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => game.completeRound({ mode: "sharing", mistakes: bumps, helpUsed: false, equation })}>
              Celebrate
            </button>
          )}
        </div>
      )}
      {ghost && (
        <div className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
          <Cookie />
        </div>
      )}
    </div>
  );
}
