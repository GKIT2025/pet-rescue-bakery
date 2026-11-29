import { useEffect, useRef, type PointerEvent } from "react";
import { digitGuide, judgeMark, lineGuide, type Judge, type Point } from "../lib/digits";

interface Props {
  expected: string;
  showDots: boolean;
  onResult: (judge: Judge) => void;
}

export function ChalkPad({ expected, showDots, onResult }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const points = useRef<Point[]>([]);
  const drawing = useRef(false);

  useEffect(() => {
    points.current = [];
    draw();
    // Redraw when the guide appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expected, showDots]);

  function draw() {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    ctx.clearRect(0, 0, w, w);
    if (showDots) {
      const guide = expected === "line" ? lineGuide() : digitGuide(expected);
      ctx.fillStyle = "rgba(255, 244, 214, 0.85)";
      for (const p of guide) {
        ctx.beginPath();
        ctx.arc((p.x / 100) * w, (p.y / 100) * w, expected === "line" ? 3.2 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = "#fffaf0";
    ctx.lineWidth = expected === "line" ? 8 : 7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255,255,255,0.35)";
    ctx.shadowBlur = 2;
    const pts = points.current;
    if (pts.length > 1) {
      ctx.beginPath();
      ctx.moveTo((pts[0].x / 100) * w, (pts[0].y / 100) * w);
      for (const p of pts.slice(1)) ctx.lineTo((p.x / 100) * w, (p.y / 100) * w);
      ctx.stroke();
    }
  }

  function local(event: PointerEvent<HTMLCanvasElement>): Point {
    const canvas = ref.current!;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    return { x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) };
  }

  function down(event: PointerEvent<HTMLCanvasElement>) {
    event.preventDefault();
    canvasPointer(event);
    drawing.current = true;
    points.current.push(local(event));
    draw();
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    event.preventDefault();
    const next = local(event);
    const prev = points.current[points.current.length - 1];
    if (prev && Math.hypot(next.x - prev.x, next.y - prev.y) < 1.2) return;
    points.current.push(next);
    draw();
  }

  function up(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    drawing.current = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
    const judged = judgeMark(expected, points.current, 100);
    if (judged === "accept") onResult("accept");
  }

  function done() {
    onResult(judgeMark(expected, points.current, 100));
  }

  function canvasPointer(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  return (
    <div className="chalk-pad">
      <canvas
        ref={ref}
        width={320}
        height={320}
        className="slate"
        data-chalk
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />
      <div className="chalk-actions">
        <button type="button" className="btn tiny ghost" onClick={() => { points.current = []; draw(); }}>
          Wipe
        </button>
        <button type="button" className="btn tiny" data-chalk-done onClick={done}>
          Done
        </button>
      </div>
    </div>
  );
}
