type Mood = "happy" | "sad" | "cheer" | "think";

function Eye({ x, y, sad }: { x: number; y: number; sad?: boolean }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={sad ? 7 : 8} ry={sad ? 6 : 9} fill="#fff" stroke="#5a3a32" strokeWidth="2" />
      <circle cx={x + 1} cy={y + 1} r="3.2" fill="#3a2a28" />
      <circle cx={x + 2.4} cy={y - 1.4} r="1.3" fill="#fff" />
    </g>
  );
}

export function Pet({ id, mood = "happy" }: { id: string; mood?: "happy" | "sad" | "idle" }) {
  const sad = mood === "sad";
  return (
    <svg viewBox="0 0 140 120" className={`pet-svg ${sad ? "sad" : "happy"}`} aria-hidden>
      <PetBody id={id} sad={sad} />
    </svg>
  );
}

function PetBody({ id, sad }: { id: string; sad: boolean }) {
  const mouth = sad ? "M62 86 q8 2 16 0" : "M60 82 q10 12 20 0";
  if (id === "whiskers") {
    return (
      <g>
        <ellipse cx="70" cy="92" rx="34" ry="18" fill="#f4a261" />
        <circle cx="70" cy="58" r="32" fill="#f6b27a" />
        <path d="M42 40 L30 18 L58 34 Z" fill="#f6b27a" stroke="#5a3a32" strokeWidth="2" />
        <path d="M98 40 L110 18 L82 34 Z" fill="#f6b27a" stroke="#5a3a32" strokeWidth="2" />
        <path d="M48 36 L38 24 L56 32 Z" fill="#f7c1d0" />
        <path d="M92 36 L102 24 L84 32 Z" fill="#f7c1d0" />
        <ellipse cx="70" cy="66" rx="16" ry="12" fill="#fff4e6" />
        <Eye x={58} y={56} sad={sad} />
        <Eye x={82} y={56} sad={sad} />
        <path d="M70 66 l-4 6 h8 z" fill="#e9899a" />
        <path d={mouth} fill="none" stroke="#5a3a32" strokeWidth="2" strokeLinecap="round" />
        <path d="M46 64 h-16 M94 64 h16 M48 70 h-14 M92 70 h14" stroke="#5a3a32" strokeWidth="2" />
        <path d="M78 34 q16 6 14 20 q-14 -2 -18 -8 q6 -8 4 -12z" fill="#f48fb1" />
      </g>
    );
  }
  if (id === "clover") {
    return (
      <g>
        <ellipse cx="70" cy="96" rx="30" ry="16" fill="#fff" />
        <circle cx="70" cy="62" r="30" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
        <ellipse cx="46" cy="28" rx="10" ry="22" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
        <ellipse cx="94" cy="28" rx="10" ry="22" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
        <ellipse cx="46" cy="30" rx="5" ry="14" fill="#f7b6c8" />
        <ellipse cx="94" cy="30" rx="5" ry="14" fill="#f7b6c8" />
        <Eye x={58} y={60} sad={sad} />
        <Eye x={82} y={60} sad={sad} />
        <ellipse cx="70" cy="72" rx="5" ry="3.5" fill="#f48fb1" />
        <path d={mouth} fill="none" stroke="#5a3a32" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "pippin") {
    return (
      <g>
        <ellipse cx="70" cy="96" rx="28" ry="14" fill="#c9b48a" />
        <ellipse cx="70" cy="64" rx="32" ry="28" fill="#e6d3a3" stroke="#5a3a32" strokeWidth="2" />
        <path d="M40 40 L28 16 L52 36 Z" fill="#e6d3a3" stroke="#5a3a32" strokeWidth="2" />
        <path d="M100 40 L112 16 L88 36 Z" fill="#e6d3a3" stroke="#5a3a32" strokeWidth="2" />
        <circle cx="70" cy="66" r="16" fill="#fff6df" />
        <Eye x={62} y={60} sad={sad} />
        <Eye x={80} y={60} sad={sad} />
        <path d="M70 70 l-5 7 h10 z" fill="#e0a15a" />
      </g>
    );
  }
  if (id === "inky") {
    return (
      <g>
        <ellipse cx="70" cy="94" rx="36" ry="18" fill="#3c3a44" />
        <circle cx="70" cy="58" r="32" fill="#4a4654" />
        <ellipse cx="70" cy="70" rx="18" ry="14" fill="#fff" />
        <path d="M40 40 q-16 -4 -18 -24 q16 2 22 16z" fill="#3c3a44" />
        <path d="M100 40 q16 -4 18 -24 q-16 2 -22 16z" fill="#3c3a44" />
        <Eye x={58} y={56} sad={sad} />
        <Eye x={82} y={56} sad={sad} />
        <ellipse cx="70" cy="68" rx="5" ry="4" fill="#5a3a32" />
        <path d={mouth} fill="none" stroke="#5a3a32" strokeWidth="2" strokeLinecap="round" />
        <path d="M48 86 q8 10 16 4" fill="#7ec8e3" opacity="0.9" />
      </g>
    );
  }
  if (id === "patches") {
    return (
      <g>
        <ellipse cx="70" cy="94" rx="36" ry="18" fill="#f3e2cf" />
        <circle cx="70" cy="58" r="32" fill="#f7efe4" />
        <circle cx="48" cy="48" r="10" fill="#d9894a" />
        <circle cx="96" cy="62" r="8" fill="#d9894a" />
        <path d="M42 42 q-18 0 -16 -22 q18 4 22 16z" fill="#c47a3a" />
        <path d="M98 42 q18 0 16 -22 q-18 4 -22 16z" fill="#f7efe4" />
        <Eye x={58} y={58} sad={sad} />
        <Eye x={84} y={58} sad={sad} />
        <ellipse cx="70" cy="70" rx="6" ry="4.5" fill="#5a3a32" />
        <path d={mouth} fill="none" stroke="#5a3a32" strokeWidth="2" strokeLinecap="round" />
        <path d="M50 78 h-8 M90 78 h8" stroke="#e9899a" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "mochi") {
    return (
      <g>
        <ellipse cx="70" cy="78" rx="40" ry="30" fill="#f2c9a0" stroke="#5a3a32" strokeWidth="2" />
        <circle cx="48" cy="40" r="10" fill="#f2c9a0" stroke="#5a3a32" strokeWidth="2" />
        <circle cx="92" cy="40" r="10" fill="#f2c9a0" stroke="#5a3a32" strokeWidth="2" />
        <circle cx="48" cy="40" r="5" fill="#f7b6c8" />
        <circle cx="92" cy="40" r="5" fill="#f7b6c8" />
        <Eye x={56} y={72} sad={sad} />
        <Eye x={84} y={72} sad={sad} />
        <ellipse cx="70" cy="84" rx="5" ry="3.5" fill="#e9899a" />
        <ellipse cx="70" cy="98" rx="8" ry="5" fill="#fff" />
      </g>
    );
  }
  if (id === "peach") {
    return (
      <g>
        <ellipse cx="70" cy="78" rx="34" ry="26" fill="#f7a8c4" stroke="#5a3a32" strokeWidth="2" />
        <circle cx="70" cy="50" r="22" fill="#ffd0e0" stroke="#5a3a32" strokeWidth="2" />
        <path d="M70 30 l6 -14 l-16 8z" fill="#f48fb1" />
        <Eye x={62} y={50} sad={sad} />
        <Eye x={80} y={50} sad={sad} />
        <path d="M64 60 q6 6 12 0" fill="#f48fb1" />
        <path d="M40 70 q-20 8 -10 22" fill="none" stroke="#f48fb1" strokeWidth="6" strokeLinecap="round" />
        <path d="M100 70 q20 8 10 22" fill="none" stroke="#f7a8c4" strokeWidth="6" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "noodle") {
    return (
      <g>
        <ellipse cx="78" cy="88" rx="48" ry="18" fill="#c47a3a" />
        <circle cx="46" cy="62" r="26" fill="#e0a15a" />
        <path d="M26 50 q-12 -2 -10 -16 q12 2 14 12z" fill="#c47a3a" />
        <path d="M58 48 q12 -8 14 -20 q-4 12 -12 16z" fill="#e0a15a" />
        <Eye x={38} y={60} sad={sad} />
        <Eye x={56} y={60} sad={sad} />
        <ellipse cx="46" cy="72" rx="5" ry="3.5" fill="#5a3a32" />
        <path d="M100 80 q16 8 8 16" fill="none" stroke="#c47a3a" strokeWidth="8" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "marshmallow") {
    return (
      <g>
        <ellipse cx="70" cy="90" rx="36" ry="18" fill="#fff" />
        <circle cx="70" cy="60" r="30" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
        <circle cx="48" cy="40" r="10" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
        <circle cx="92" cy="40" r="10" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
        <Eye x={58} y={60} sad={sad} />
        <Eye x={82} y={60} sad={sad} />
        <ellipse cx="70" cy="72" rx="5" ry="3" fill="#f4a6b5" />
        <path d={mouth} fill="none" stroke="#5a3a32" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "bean") {
    return (
      <g>
        <ellipse cx="70" cy="78" rx="36" ry="28" fill="#8fbf7a" stroke="#5a3a32" strokeWidth="2" />
        <ellipse cx="70" cy="74" rx="22" ry="16" fill="#d7ecc4" />
        <circle cx="70" cy="46" r="18" fill="#c5e2a8" stroke="#5a3a32" strokeWidth="2" />
        <Eye x={63} y={46} sad={sad} />
        <Eye x={78} y={46} sad={sad} />
        <path d="M66 54 q4 4 8 0" fill="none" stroke="#5a3a32" strokeWidth="2" />
        <path d="M40 90 q8 10 16 0 M84 90 q-8 10 -16 0" fill="none" stroke="#6aa15a" strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "pumpkin") {
    return (
      <g>
        <ellipse cx="70" cy="94" rx="32" ry="16" fill="#e07a3d" />
        <circle cx="70" cy="58" r="30" fill="#f0944d" />
        <path d="M46 36 L38 14 L58 32 Z" fill="#f0944d" stroke="#5a3a32" strokeWidth="2" />
        <path d="M94 36 L102 14 L82 32 Z" fill="#f0944d" stroke="#5a3a32" strokeWidth="2" />
        <ellipse cx="70" cy="68" rx="14" ry="10" fill="#fff" />
        <Eye x={58} y={56} sad={sad} />
        <Eye x={82} y={56} sad={sad} />
        <ellipse cx="70" cy="68" rx="4" ry="3" fill="#5a3a32" />
        <path d={mouth} fill="none" stroke="#5a3a32" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx="70" cy="94" rx="36" ry="18" fill="#f0b44c" />
      <circle cx="70" cy="58" r="32" fill="#f6c36b" />
      <path d="M42 42 q-16 -2 -18 -22 q16 2 22 16z" fill="#e0a15a" />
      <path d="M98 42 q16 -2 18 -22 q-16 2 -22 16z" fill="#e0a15a" />
      <ellipse cx="70" cy="70" rx="16" ry="12" fill="#fff1d6" />
      <Eye x={58} y={56} sad={sad} />
      <Eye x={82} y={56} sad={sad} />
      <ellipse cx="70" cy="68" rx="5.5" ry="4" fill="#5a3a32" />
      <path d={sad ? "M62 84 q8 2 16 0" : "M60 80 q10 10 20 0"} fill="none" stroke="#5a3a32" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M58 78 q-14 6 -8 12 M82 78 q14 6 8 12" fill="none" stroke="#f48fb1" strokeWidth="3" strokeLinecap="round" />
      <path d="M46 86 l-6 16 M70 92 l2 16 M94 86 l8 14" stroke="#e0a15a" strokeWidth="6" strokeLinecap="round" />
      <path d="M78 48 q18 2 16 16 q-12 0 -16 -6 q2 -8 0 -10z" fill="#64b5f6" />
    </g>
  );
}

export function ChefOwl({ mood = "happy" }: { mood?: Mood }) {
  const brow = mood === "think" ? "M48 58 q8 -8 16 0" : mood === "cheer" ? "M48 56 q8 -10 16 2" : "M50 60 q8 -4 14 0";
  return (
    <svg viewBox="0 0 160 170" className="owl-svg" aria-hidden>
      <ellipse cx="80" cy="118" rx="46" ry="40" fill="#7e6bc4" />
      <path d="M58 100 h44 q6 28 -22 36 q-28 -8 -22 -36z" fill="#fff6ea" />
      <circle cx="80" cy="72" r="36" fill="#f3d7a1" />
      <path d="M48 58 L34 28 L64 50 Z" fill="#f3d7a1" stroke="#5a3a32" strokeWidth="2" />
      <path d="M112 58 L126 28 L96 50 Z" fill="#f3d7a1" stroke="#5a3a32" strokeWidth="2" />
      <path d="M46 18 h68 l-8 22 h-52z" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
      <rect x="70" y="4" width="20" height="18" rx="4" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
      <circle cx="66" cy="74" r="14" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
      <circle cx="96" cy="74" r="14" fill="#fff" stroke="#5a3a32" strokeWidth="2" />
      <circle cx="66" cy="76" r="5" fill="#3a2a28" />
      <circle cx="96" cy="76" r="5" fill="#3a2a28" />
      <circle cx="68" cy="74" r="1.6" fill="#fff" />
      <circle cx="98" cy="74" r="1.6" fill="#fff" />
      <path d={brow} fill="none" stroke="#5a3a32" strokeWidth="2" />
      <path d="M92 60 q8 -6 16 0" fill="none" stroke="#5a3a32" strokeWidth="2" />
      <path d="M80 84 l-6 8 h12 z" fill="#e0a15a" />
      <path d={mood === "think" ? "M72 98 q8 4 16 0" : "M70 96 q10 10 20 0"} fill="none" stroke="#5a3a32" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M62 112 q10 6 18 0" fill="none" stroke="#f48fb1" strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="124" r="6" fill="#f48fb1" />
      <path d="M48 108 q-16 10 -6 28" fill="none" stroke="#7e6bc4" strokeWidth="10" strokeLinecap="round" />
      <path d="M112 108 q16 10 6 28" fill="none" stroke="#7e6bc4" strokeWidth="10" strokeLinecap="round" />
    </svg>
  );
}

export function Baker() {
  return (
    <svg viewBox="0 0 80 80" className="baker" aria-hidden>
      <circle cx="40" cy="36" r="22" fill="#f6c9a8" />
      <path d="M18 34 q2 -24 22 -24 q20 0 22 24 q-8 6 -22 6 q-14 0 -22 -6z" fill="#6b3a2a" />
      <circle cx="52" cy="22" r="6" fill="#f48fb1" />
      <circle cx="32" cy="38" r="2.2" fill="#3a2a28" />
      <circle cx="48" cy="38" r="2.2" fill="#3a2a28" />
      <path d="M34 46 q6 6 12 0" fill="none" stroke="#c47a6a" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 74 q8 -20 24 -20 q16 0 24 20z" fill="#f48fb1" />
      <path d="M28 58 h24 v6 h-24z" fill="#fff" />
    </svg>
  );
}

export function Cookie({ tiny = false }: { tiny?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={tiny ? "cookie tiny" : "cookie"} aria-hidden>
      <circle cx="20" cy="20" r="16" fill="#d9924a" />
      <circle cx="20" cy="20" r="13" fill="#f0b56a" />
      <circle cx="14" cy="16" r="2" fill="#6b3a1f" />
      <circle cx="23" cy="15" r="1.6" fill="#6b3a1f" />
      <circle cx="18" cy="23" r="1.8" fill="#6b3a1f" />
      <circle cx="26" cy="22" r="1.5" fill="#6b3a1f" />
    </svg>
  );
}

export function Tray({ count = 10 }: { count?: number }) {
  return (
    <svg viewBox="0 0 86 54" className="tray" aria-hidden>
      <rect x="4" y="10" width="78" height="36" rx="10" fill="#e7c49a" stroke="#a56b3c" strokeWidth="3" />
      <rect x="10" y="16" width="66" height="24" rx="6" fill="#f6e2c4" />
      {Array.from({ length: Math.min(count, 10) }, (_, i) => {
        const x = 16 + (i % 5) * 12;
        const y = i < 5 ? 22 : 32;
        return <circle key={i} cx={x} cy={y} r="4" fill="#e0a15a" />;
      })}
    </svg>
  );
}

export function PawCoin() {
  return (
    <svg viewBox="0 0 32 32" className="coin" aria-hidden>
      <circle cx="16" cy="16" r="14" fill="#f6c445" stroke="#e09a2b" strokeWidth="2" />
      <circle cx="16" cy="18" r="4" fill="#fff6d8" />
      <circle cx="10" cy="12" r="2.2" fill="#fff6d8" />
      <circle cx="16" cy="10" r="2.2" fill="#fff6d8" />
      <circle cx="22" cy="12" r="2.2" fill="#fff6d8" />
    </svg>
  );
}

export function Star({ filled = true }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={filled ? "star filled" : "star empty"} aria-hidden>
      <path
        d="M20 4 l4.5 10 11 .8 -8.4 7 2.6 10.6 L20 27.2 10.3 32.4 12.9 21.8 4.5 14.8 15.5 14z"
        fill={filled ? "#ffd54f" : "transparent"}
        stroke="#e6a322"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Flame() {
  return (
    <svg viewBox="0 0 32 32" className="flame" aria-hidden>
      <path d="M16 3s6 6 6 12a6 6 0 1 1-12 0c0-2 2-4 2-4s0 3 4 3c0-4 0-11 0-11z" fill="#ff8a3d" />
      <path d="M16 14c2 2 3 3 3 5a3 3 0 1 1-6 0c0-2 3-5 3-5z" fill="#ffe082" />
    </svg>
  );
}

export function StickerArt({ id }: { id: string }) {
  const label: Record<string, string> = {
    cupcake: "🧁",
    paw: "🐾",
    whisk: "🥄",
    heart: "💗",
    oven: "🧤",
    star: "🍪",
    flower: "🌸",
    jar: "🍯",
  };
  return <span className="sticker-art" aria-hidden>{label[id] ?? "✨"}</span>;
}

export function DecorArt({ id }: { id: string }) {
  if (id === "flower") return <span className="decor flower" aria-hidden>🌸</span>;
  if (id === "bell") return <span className="decor bell" aria-hidden>🔔</span>;
  if (id === "cushion") return <span className="decor cushion" aria-hidden />;
  if (id === "apron") return <span className="decor apron" aria-hidden>🎀</span>;
  if (id === "whisk") return <span className="decor whisk" aria-hidden>🥄</span>;
  if (id === "banner") return <span className="decor banner" aria-hidden>🎉</span>;
  return null;
}
