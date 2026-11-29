import type { CSSProperties } from "react";

export type SceneName = "bakery" | "park" | "castle" | "cave" | "map";

export const SPOTS = [
  { x: 48, y: 84 },
  { x: 30, y: 76 },
  { x: 64, y: 68 },
  { x: 36, y: 59 },
  { x: 60, y: 51 },
  { x: 32, y: 41 },
  { x: 58, y: 33 },
  { x: 40, y: 24 },
  { x: 72, y: 18 },
];

const SCENES: Record<string, SceneName> = {
  "share-4": "bakery",
  "share-6": "bakery",
  "share-9": "park",
  "left-7": "park",
  "smash-10": "park",
  "live-24": "castle",
  "live-52": "castle",
  "live-29": "castle",
  "boss-36": "cave",
};

export function sceneFor(id: string): SceneName {
  return SCENES[id] ?? "bakery";
}

export function Scene({ name }: { name: SceneName }) {
  return <img className="scene-bg" src={`/scenes/${name}.jpg`} alt="" />;
}

type Mood = "hungry" | "happy" | "idle";

const COATS: Record<string, { body: string; shade: string; belly: string; ear: string; extra?: string }> = {
  biscuit: { body: "#f0b429", shade: "#e0942a", belly: "#fff3d2", ear: "#e08a3c", extra: "#3d9be9" },
  patches: { body: "#fff8f0", shade: "#f0ddc8", belly: "#fff", ear: "#e0a15a", extra: "#f48fb1" },
  whiskers: { body: "#c9d2da", shade: "#aeb8c2", belly: "#fff", ear: "#8d98a3", extra: "#f48fb1" },
  clover: { body: "#fff", shade: "#f4f4f4", belly: "#fff", ear: "#f7b6c8", extra: "#f48fb1" },
  inky: { body: "#514b5e", shade: "#3c3648", belly: "#fff", ear: "#2c2836", extra: "#7ec8e3" },
  mochi: { body: "#f6c99a", shade: "#e8b07a", belly: "#fff6ea", ear: "#f7b6c8", extra: "#e9899a" },
};

export function BigPet({ id, mood = "idle", chomp = false }: { id: string; mood?: Mood; chomp?: boolean }) {
  const coat = COATS[id] ?? COATS.biscuit;
  const happy = mood === "happy";
  const hungry = mood === "hungry";
  const bunny = id === "clover";
  const cat = id === "whiskers";
  return (
    <svg viewBox="0 0 180 200" className={`big-pet ${happy ? "happy" : ""} ${hungry ? "hungry" : ""} ${chomp ? "chomp" : ""}`} aria-hidden>
      <g className="bob">
        <path className="wag" d="M28 126c-22 8-32 28-18 40 12-14 28-18 40-12" fill={coat.shade} />
        <ellipse cx="90" cy="168" rx="46" ry="16" fill="rgba(90,50,20,.18)" />
        <ellipse cx="90" cy="132" rx="52" ry="40" fill={coat.body} />
        <ellipse cx="90" cy="146" rx="32" ry="22" fill={coat.belly} />
        {id === "patches" && <ellipse cx="58" cy="118" rx="16" ry="12" fill="#e09a55" />}
        {bunny ? (
          <>
            <ellipse cx="58" cy="58" rx="14" ry="36" fill={coat.body} stroke="#5a3a32" strokeWidth="3" />
            <ellipse cx="122" cy="58" rx="14" ry="36" fill={coat.body} stroke="#5a3a32" strokeWidth="3" />
            <ellipse cx="58" cy="64" rx="7" ry="22" fill={coat.ear} />
            <ellipse cx="122" cy="64" rx="7" ry="22" fill={coat.ear} />
          </>
        ) : (
          <>
            <path d="M48 78 L28 28 L78 58 Z" fill={coat.body} stroke="#5a3a32" strokeWidth="3" />
            <path d="M132 78 L152 28 L102 58 Z" fill={coat.shade} stroke="#5a3a32" strokeWidth="3" />
          </>
        )}
        <circle cx="90" cy="86" r="46" fill={coat.body} stroke="#5a3a32" strokeWidth="3" />
        <ellipse cx="90" cy="100" rx="26" ry="18" fill={coat.belly} />
        {cat && (
          <>
            <path d="M40 96 h-18 M140 96 h18 M42 106 h-14 M138 106 h14" stroke="#5a3a32" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        <g className="eye" transform="translate(68 78)">
          <ellipse cx="0" cy="0" rx="12" ry="14" fill="#fff" stroke="#5a3a32" strokeWidth="3" />
          <circle cx="2" cy="2" r="6" fill="#3a2a28" />
          <circle cx="5" cy="-2" r="2.2" fill="#fff" />
          <ellipse className="lid" cx="0" cy="0" rx="13" ry="15" fill={coat.body} />
        </g>
        <g className="eye" transform="translate(112 78)">
          <ellipse cx="0" cy="0" rx="12" ry="14" fill="#fff" stroke="#5a3a32" strokeWidth="3" />
          <circle cx="2" cy="2" r="6" fill="#3a2a28" />
          <circle cx="5" cy="-2" r="2.2" fill="#fff" />
          <ellipse className="lid" cx="0" cy="0" rx="13" ry="15" fill={coat.body} />
        </g>
        {hungry && (
          <>
            <path d="M54 62 q12 8 22 0" fill="none" stroke="#5a3a32" strokeWidth="3" strokeLinecap="round" />
            <path d="M104 62 q12 8 22 0" fill="none" stroke="#5a3a32" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        <ellipse cx="90" cy="102" rx="7" ry="5" fill="#e9899a" />
        <g className="pet-mouth">
          {happy ? (
            <>
              <path d="M74 112 q16 18 32 0" fill="#e9899a" stroke="#5a3a32" strokeWidth="3" />
              <ellipse cx="90" cy="120" rx="8" ry="5" fill="#f48fb1" />
            </>
          ) : (
            <path d="M76 114 q14 6 28 0" fill="none" stroke="#5a3a32" strokeWidth="3" strokeLinecap="round" />
          )}
        </g>
        {id === "biscuit" && <path d="M62 118 q28 10 56 0 l-6 16 q-22 8 -44 0z" fill={coat.extra} />}
        {id === "patches" && <path d="M64 122 q26 8 52 0 l-8 12 q-18 6 -36 0z" fill={coat.extra} />}
        {cat && <path d="M108 48 q22 4 18 28 q-20-4 -24-12 q8-10 6-16z" fill={coat.extra} />}
        {id === "inky" && <path d="M70 150 q8 14 20 6" fill={coat.extra} />}
      </g>
    </svg>
  );
}

export function CookieFace() {
  return (
    <svg viewBox="0 0 80 80" className="cookie-art" aria-hidden>
      <ellipse cx="40" cy="58" rx="26" ry="8" fill="rgba(120,70,20,.25)" />
      <circle cx="40" cy="38" r="28" fill="#e0a84e" />
      <circle cx="40" cy="36" r="26" fill="#f0c27a" />
      <circle cx="40" cy="34" r="22" fill="#f8d7a0" />
      <circle cx="28" cy="30" r="3.4" fill="#6b3a22" />
      <circle cx="46" cy="24" r="3.1" fill="#6b3a22" />
      <circle cx="44" cy="40" r="3.6" fill="#6b3a22" />
      <circle cx="30" cy="44" r="2.7" fill="#6b3a22" />
      <circle cx="54" cy="36" r="2.8" fill="#6b3a22" />
      <ellipse cx="30" cy="24" rx="8" ry="4" fill="#fff" opacity=".45" />
    </svg>
  );
}

export function CrateFace() {
  return (
    <svg viewBox="0 0 88 80" className="crate-art" aria-hidden>
      <rect x="8" y="28" width="72" height="44" rx="8" fill="#e0a15a" stroke="#8a5a2b" strokeWidth="3" />
      <path d="M8 42 h72 M24 28 v44 M64 28 v44" stroke="#c4843e" strokeWidth="3" />
      <circle cx="28" cy="22" r="10" fill="#f0c27a" />
      <circle cx="44" cy="16" r="10" fill="#f6d39a" />
      <circle cx="60" cy="22" r="10" fill="#e7b56a" />
      <rect x="30" y="44" width="28" height="16" rx="6" fill="#fff6df" />
      <text x="44" y="57" textAnchor="middle" fontSize="14" fontFamily="Fredoka, sans-serif" fill="#8a5a2b" fontWeight="700">
        10
      </text>
    </svg>
  );
}

export function FancyPlate() {
  return (
    <svg viewBox="0 0 140 46" className="plate-art" aria-hidden>
      <ellipse cx="70" cy="28" rx="64" ry="16" fill="#f3b7c8" />
      <ellipse cx="70" cy="22" rx="56" ry="14" fill="#fff" />
      <ellipse cx="70" cy="22" rx="40" ry="9" fill="#fff4f7" />
      <path d="M70 12 l2.2 4.4 4.8.5-3.6 3.2 1 4.6L70 22l-4.4 2.7 1-4.6-3.6-3.2 4.8-.5z" fill="#f48fb1" />
    </svg>
  );
}

export function DragonBadge() {
  return (
    <svg viewBox="0 0 64 64" className="dragon-badge" aria-hidden>
      <circle cx="32" cy="36" r="22" fill="#8ee08a" stroke="#2f7a45" strokeWidth="3" />
      <path d="M18 28 L12 10 L28 24 Z" fill="#f48fb1" />
      <path d="M46 28 L52 10 L36 24 Z" fill="#f48fb1" />
      <circle cx="24" cy="36" r="4" fill="#3a2a28" />
      <circle cx="40" cy="36" r="4" fill="#3a2a28" />
      <path d="M26 46 q6 6 12 0" fill="none" stroke="#2f7a45" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Dragon({ cheer = false }: { cheer?: boolean }) {
  return (
    <svg viewBox="0 0 220 160" className={`dragon ${cheer ? "happy" : "hungry"}`} aria-hidden>
      <g className="bob">
        <ellipse cx="120" cy="120" rx="70" ry="28" fill="#7dce82" />
        <path d="M40 90 q-20 20 10 28" fill="#3e9a55" className="wag" />
        <circle cx="150" cy="78" r="42" fill="#8ee08a" stroke="#2f7a45" strokeWidth="3" />
        <path d="M120 50 L108 18 L140 46 Z" fill="#f48fb1" />
        <path d="M168 48 L190 16 L176 52 Z" fill="#f48fb1" />
        <ellipse cx="136" cy="76" rx="8" ry="10" fill="#fff" />
        <ellipse cx="166" cy="76" rx="8" ry="10" fill="#fff" />
        <circle cx="138" cy="78" r="4" fill="#3a2a28" />
        <circle cx="168" cy="78" r="4" fill="#3a2a28" />
        <ellipse className="lid" cx="136" cy="76" rx="9" ry="11" fill="#8ee08a" />
        <ellipse className="lid" cx="166" cy="76" rx="9" ry="11" fill="#8ee08a" />
        <ellipse cx="152" cy="92" rx="10" ry="6" fill="#f48fb1" />
        {cheer ? <path d="M136 100 q16 14 32 0" fill="#e07a9a" /> : <path d="M138 102 q14 4 28 0" fill="none" stroke="#2f7a45" strokeWidth="3" />}
      </g>
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 48 48" className="lock-art" aria-hidden>
      <rect x="10" y="20" width="28" height="22" rx="6" fill="#ffe56a" stroke="#e0b000" strokeWidth="3" />
      <path d="M16 20 v-6 a8 8 0 0 1 16 0 v6" fill="none" stroke="#e0b000" strokeWidth="4" />
      <circle cx="24" cy="31" r="3" fill="#a07800" />
    </svg>
  );
}

export function CoinIcon() {
  return (
    <svg viewBox="0 0 36 36" className="coin-art" aria-hidden>
      <circle cx="18" cy="18" r="15" fill="#f0b429" stroke="#c48414" strokeWidth="3" />
      <circle cx="18" cy="18" r="8" fill="#ffe56a" />
      <path d="M18 12 v4 M15 16 h6" stroke="#c48414" strokeWidth="2" />
    </svg>
  );
}

export function GoldStar({ delay }: { delay: number }) {
  return (
    <svg viewBox="0 0 64 64" className="gold-star" style={{ animationDelay: `${delay}s` }} aria-hidden>
      <path d="M32 4 l7 18 19 2-14 12 4 18-16-10-16 10 4-18L6 24l19-2z" fill="#ffe56a" stroke="#e0b000" strokeWidth="3" />
    </svg>
  );
}

export function Confetti() {
  const bits = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    left: (i * 37) % 100,
    delay: (i % 8) * 0.08,
    color: ["#ffe56a", "#f48fb1", "#7dce82", "#8ec8ff", "#fff", "#ffb15a"][i % 6],
  }));
  return (
    <div className="confetti" aria-hidden>
      {bits.map((bit) => (
        <i key={bit.id} style={{ left: `${bit.left}%`, background: bit.color, animationDelay: `${bit.delay}s` }} />
      ))}
    </div>
  );
}

export function FlyingTreat({ x, y, dx, dy, kind }: { x: number; y: number; dx: number; dy: number; kind: "cookie" | "crate" }) {
  const style = { left: x, top: y, "--dx": `${dx}px`, "--dy": `${dy}px` } as CSSProperties;
  return <div className="flight" style={style}>{kind === "crate" ? <CrateFace /> : <CookieFace />}</div>;
}
