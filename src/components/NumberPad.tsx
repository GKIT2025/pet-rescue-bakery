import { useEffect } from "react";

const COLORS = ["#f7a1c4", "#ffc46b", "#ffe08a", "#b7e39a", "#c9b6f2", "#8fd3c8", "#f3b18a", "#a9c8f5", "#f5a3b5", "#f7d38a"];

interface Props {
  entry: string;
  glow?: string | null;
  onDigit: (d: string) => void;
  onErase: () => void;
  onCheck?: () => void;
  showCheck?: boolean;
  disabled?: boolean;
}

export function NumberPad({ entry, glow, onDigit, onErase, onCheck, showCheck, disabled }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (disabled) return;
      if (event.key >= "0" && event.key <= "9") onDigit(event.key);
      else if (event.key === "Backspace") onErase();
      else if (event.key === "Enter" && onCheck) onCheck();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled, onDigit, onErase, onCheck]);

  return (
    <div className="pad-wrap">
      <div className={`entry ${entry ? "filled" : ""}`} data-entry={entry} aria-live="polite">
        {entry || "?"}
      </div>
      <div className="pad">
        {COLORS.map((color, n) => (
          <button
            key={n}
            type="button"
            className={`key ${glow === String(n) ? "glow" : ""}`}
            style={{ background: color }}
            onClick={() => onDigit(String(n))}
            disabled={disabled}
            data-key={n}
          >
            {n}
          </button>
        ))}
        <button type="button" className="key wide eraser" onClick={onErase} disabled={disabled}>
          Erase
        </button>
        {showCheck && (
          <button type="button" className="key wide check" onClick={onCheck} disabled={disabled} data-check>
            Check
          </button>
        )}
      </div>
    </div>
  );
}
