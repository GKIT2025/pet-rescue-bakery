import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { displayDigit, isBroughtDown, type Board } from "../lib/division";

export interface Pulse {
  area: "quotient" | "product" | "line" | "diff" | "bring" | "remainder" | "scratch";
  cols: number[];
  rowId?: string;
}

interface Props {
  board: Board;
  divisor: number;
  pulse?: Pulse | null;
  ghosts?: Array<"product" | "line" | "diff">;
  lineSpan?: [number, number] | null;
  bringFrom?: number | null;
  overlay?: ReactNode;
  chalk?: boolean;
}

export function DivisionBoard({ board, divisor, pulse, ghosts = [], lineSpan, bringFrom, overlay, chalk }: Props) {
  const cols = board.cols;
  return (
    <div
      className={`ld ${chalk ? "chalk" : "paper"}`}
      data-dividend={board.dividend.join("")}
      data-divisor={divisor}
      style={{ ["--cols" as string]: String(cols) }}
    >
      <div className="ld-grid" style={{ gridTemplateColumns: `auto 28px repeat(${cols}, var(--cell))` }}>
        <div />
        <div />
        {board.quotient.map((digit, i) => (
          <div
            key={`q${i}`}
            className={cellCls(board, "q", i, pulse?.area === "quotient" && pulse.cols.includes(i))}
            data-q={i}
          >
            {pulse?.area === "quotient" && pulse.cols[0] === i && overlay ? overlay : digit ?? ""}
          </div>
        ))}

        <div className="ld-divisor" data-divisor-label style={{ gridColumn: 1, gridRow: 2 }}>
          {divisor}
        </div>
        <div className="ld-bracket" style={{ gridColumn: 2, gridRow: `2 / span ${1 + board.rows.length + ghosts.length}` }} />
        {board.dividend.map((digit, i) => (
          <div key={`d${i}`} className="ld-cell dividend" data-d={i} style={{ gridColumn: 3 + i, gridRow: 2 }}>
            {digit}
          </div>
        ))}

        {board.rows.map((row, rIndex) => {
          const gridRow = 3 + rIndex;
          if (row.kind === "line") {
            return Array.from({ length: cols }, (_, i) => (
              <div
                key={`${row.id}-${i}`}
                className={`ld-cell rule ${i >= (row.from ?? 0) && i <= (row.to ?? 0) ? "on" : ""} ${board.fresh.includes(row.id) ? "fresh" : ""}`}
                data-row={row.id}
                data-col={i}
                style={{ gridColumn: 3 + i, gridRow }}
              />
            ));
          }
          const cells = row.cells!;
          return cells.map((digit, i) => {
            const shown = displayDigit(cells, i);
            const brought = row.id.startsWith("diff") && isBroughtDown(cells, i) && shown !== "";
            const isBring = pulse?.area === "bring" && row.id.startsWith("diff") && pulse.cols.includes(i) && isLastDiff(board, row.id);
            const isSlot = pulse?.rowId === row.id && pulse.cols.includes(i);
            const showMinus = row.minusCol === i && shown !== "";
            return (
              <div
                key={`${row.id}-${i}`}
                className={`${cellCls(board, `${row.id}:${i}`, i, Boolean(isBring || isSlot), digit)} ${brought ? "brought" : ""}`}
                data-row={row.id}
                data-col={i}
                data-bring={brought || isBring ? i : undefined}
                data-bring-col={brought || isBring ? i : undefined}
                style={{ gridColumn: 3 + i, gridRow }}
              >
                {showMinus && (
                  <span className="ld-minus" data-minus="-">
                    -
                  </span>
                )}
                {isSlot && overlay ? overlay : shown}
                {brought && <i className="ld-bring-arrow" />}
              </div>
            );
          });
        })}

        {ghosts.map((ghost, gi) => {
          const gridRow = 3 + board.rows.length + gi;
          if (ghost === "line") {
            const from = lineSpan ? lineSpan[0] : Math.min(...(pulse?.cols ?? [0]));
            const to = lineSpan ? lineSpan[1] : Math.max(...(pulse?.cols ?? [0]));
            return (
              <div key="ghost-line" className="ghost-line" style={{ gridColumn: `3 / span ${cols}`, gridRow }}>
                <div className="ld-row">
                  {Array.from({ length: cols }, (_, i) => (
                    <div key={i} className={`ld-cell rule ${i >= from && i <= to ? "on pulse" : ""}`} data-col={i} data-ghost="line" />
                  ))}
                </div>
                {pulse?.area === "line" && overlay ? <div className="line-overlay">{overlay}</div> : null}
              </div>
            );
          }
          return Array.from({ length: cols }, (_, i) => {
            const on = pulse?.cols.includes(i) && (pulse.area === ghost || (ghost === "product" && pulse.area === "product") || (ghost === "diff" && pulse.area === "diff"));
            return (
              <div
                key={`${ghost}-${i}`}
                className={`ld-cell ghost ${on ? "pulse" : ""}`}
                data-ghost={ghost}
                data-col={i}
                data-bring={ghost === "diff" && pulse?.area === "bring" ? i : undefined}
                style={{ gridColumn: 3 + i, gridRow }}
              >
                {on && overlay && pulse?.cols[0] === i ? overlay : ""}
              </div>
            );
          });
        })}
      </div>
      {board.rows.flatMap((row) => {
        if (!row.cells || !row.id.startsWith("diff")) return [];
        return row.cells.flatMap((_, i) =>
          isBroughtDown(row.cells!, i) && displayDigit(row.cells!, i)
            ? [<BringArrow key={`${row.id}-arrow-${i}`} from={i} to={i} marker={`arrow-${row.id}-${i}`} />]
            : [],
        );
      })}
      {board.remainder != null && (
        <div className="ld-rem fresh" data-remainder={board.remainder}>
          R {board.remainder}
        </div>
      )}
      {pulse?.area === "remainder" && board.remainder == null && (
        <div className="ld-rem pulse" data-remainder-slot>
          R {overlay ?? "?"}
        </div>
      )}
      {bringFrom != null && pulse?.area === "bring" && <BringArrow from={bringFrom} to={pulse.cols[0]} />}
    </div>
  );
}

function isLastDiff(board: Board, id: string) {
  const diffs = board.rows.filter((r) => r.id.startsWith("diff"));
  return diffs.length > 0 && diffs[diffs.length - 1].id === id;
}

function cellCls(board: Board, key: string, _col: number, pulse: boolean, digit?: string | null) {
  const fresh = board.fresh.includes(key) || board.fresh.includes(`q:${_col}`) || (digit && board.fresh.includes(key));
  return `ld-cell ${pulse ? "pulse" : ""} ${fresh ? "fresh" : ""}`;
}

function BringArrow({ from, to, marker = "ld-arrow" }: { from: number; to: number; marker?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [pos, setPos] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  useLayoutEffect(() => {
    const svg = ref.current;
    const root = svg?.parentElement;
    if (!svg || !root) return;
    const a = root.querySelector(`[data-d="${from}"]`);
    const marks = root.querySelectorAll(`[data-bring-col="${to}"]`);
    const b = marks[marks.length - 1];
    if (!a || !b) return;
    const rb = root.getBoundingClientRect();
    const ra = a.getBoundingClientRect();
    const rt = b.getBoundingClientRect();
    setPos({
      x1: ra.left + ra.width / 2 - rb.left,
      y1: ra.bottom - rb.top - 2,
      x2: rt.left + rt.width / 2 - rb.left,
      y2: rt.top - rb.top + 8,
    });
  }, [from, to]);
  return (
    <svg ref={ref} className="bring-arrow" aria-hidden>
      <defs>
        <marker id={marker} markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="#e85d8c" />
        </marker>
      </defs>
      {pos && (
        <line x1={pos.x1} y1={pos.y1} x2={pos.x2} y2={pos.y2} stroke="#e85d8c" strokeWidth="4" strokeLinecap="round" markerEnd={`url(#${marker})`} />
      )}
    </svg>
  );
}
