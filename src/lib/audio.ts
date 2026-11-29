let ctx: AudioContext | null = null;
let enabled = true;
let musicOn = true;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let tuneStep = 0;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

export function setMusicEnabled(on: boolean) {
  musicOn = on;
  if (!on && musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  } else if (on) startMusic();
}

const MELODY = [523, 587, 659, 784, 659, 587, 698, 784, 880, 784, 659, 523];

function startMusic() {
  if (!musicOn || musicTimer) return;
  musicTimer = setInterval(() => {
    if (!musicOn || !enabled) return;
    const ac = context();
    if (!ac) return;
    const note = MELODY[tuneStep % MELODY.length];
    const t = ac.currentTime;
    tone(note, t, 0.36, "triangle", 0.035);
    tone(note / 2, t, 0.4, "sine", 0.02);
    if (tuneStep % 4 === 0) tone(note * 2, t + 0.05, 0.12, "sine", 0.012);
    tuneStep += 1;
  }, 420);
}

function context(): AudioContext | null {
  if (!enabled) return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

let audioLogged = false;

function tone(freq: number, when: number, dur: number, type: OscillatorType, gain: number) {
  const ac = context();
  if (!ac) return;
  if (!audioLogged) {
    audioLogged = true;
    console.info("bakery-audio");
  }
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

export function unlockAudio() {
  context();
  startMusic();
}

export function playTap() {
  const ac = context();
  if (!ac) return;
  tone(620, ac.currentTime, 0.07, "sine", 0.05);
}

export function playCorrect() {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime;
  tone(523, t, 0.12, "triangle", 0.06);
  tone(659, t + 0.08, 0.12, "triangle", 0.06);
  tone(784, t + 0.16, 0.18, "triangle", 0.07);
}

export function playSoft() {
  const ac = context();
  if (!ac) return;
  tone(320, ac.currentTime, 0.16, "sine", 0.04);
}

export function playDrop() {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime;
  tone(540, t, 0.08, "sine", 0.05);
  tone(420, t + 0.06, 0.1, "sine", 0.04);
}

export function playPop() {
  const ac = context();
  if (!ac) return;
  tone(880, ac.currentTime, 0.08, "square", 0.03);
  tone(1320, ac.currentTime + 0.04, 0.1, "sine", 0.04);
}

export function playChomp() {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime;
  tone(180, t, 0.07, "sawtooth", 0.03);
  tone(320, t + 0.05, 0.09, "triangle", 0.05);
}

export function playSparkle() {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime;
  [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.07, 0.16, "sine", 0.035));
}

export function playCelebrate() {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime;
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, t + i * 0.08, 0.22, "triangle", 0.06));
  playSparkle();
}

export function playSad() {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime;
  tone(392, t, 0.14, "sine", 0.04);
  tone(330, t + 0.1, 0.2, "sine", 0.04);
}
