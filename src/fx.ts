import confetti from "canvas-confetti";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const PETALS = ["#f29d38", "#f5b942", "#e8577a", "#c2185b", "#fbd06b", "#ff8a3d", "#7fbf9f"];

let marigold: confetti.Shape | undefined;
let modak: confetti.Shape | undefined;
function shapes() {
  if (!marigold) {
    try {
      marigold = confetti.shapeFromText({ text: "🌼", scalar: 2 });
      modak = confetti.shapeFromText({ text: "🍡", scalar: 2 });
    } catch { /* older browsers */ }
  }
}

/** Petals bursting from a screen point (clientX/Y). */
export function burst(x: number, y: number, count = 50) {
  if (reduced()) return;
  shapes();
  confetti({
    particleCount: count, spread: 80, startVelocity: 32, gravity: 0.7, ticks: 220, scalar: 1.1,
    origin: { x: x / innerWidth, y: y / innerHeight }, colors: PETALS,
    shapes: marigold ? ["circle", "circle", marigold] : ["circle"], zIndex: 80,
  });
}

/** Petals raining from the top of the screen. */
export function shower(ms = 2200) {
  if (reduced()) return;
  shapes();
  const end = Date.now() + ms;
  (function frame() {
    confetti({
      particleCount: 4, angle: 270, spread: 140, startVelocity: 8, gravity: 0.45, drift: Math.random() - 0.5,
      ticks: 380, origin: { x: Math.random(), y: -0.05 }, colors: PETALS,
      shapes: marigold ? ["circle", marigold] : ["circle"], scalar: 1.2, zIndex: 80,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

export function modakRain(x: number, y: number) {
  if (reduced()) return;
  shapes();
  confetti({
    particleCount: 14, spread: 60, startVelocity: 26, gravity: 0.9, ticks: 160,
    origin: { x: x / innerWidth, y: y / innerHeight }, colors: ["#f5b942", "#fff3d1"],
    shapes: modak ? [modak] : ["circle"], scalar: 1.6, zIndex: 80,
  });
}

let heart: confetti.Shape | undefined;
export function hearts(x: number, y: number) {
  if (reduced()) return;
  try { heart ??= confetti.shapeFromText({ text: "💖", scalar: 2.4 }); } catch { /* older browsers */ }
  confetti({
    particleCount: 26, spread: 100, startVelocity: 30, gravity: 0.5, ticks: 200, scalar: 2,
    origin: { x: x / innerWidth, y: y / innerHeight }, shapes: heart ? [heart] : ["circle"], colors: ["#ff5d8f"], zIndex: 80,
  });
}

/* ---------- Dhol: synthesised with Web Audio ---------- */
let ac: AudioContext | null = null;
function ctx() {
  if (!ac) ac = new AudioContext();
  if (ac.state === "suspended") void ac.resume();
  return ac;
}
/** low = bass side (dagga), high = treble side (tilli) */
export function dhol(kind: "low" | "high", when?: number, vol = 1) {
  const a = ctx(), t = when ?? a.currentTime;
  const o = a.createOscillator(), g = a.createGain();
  o.type = "sine";
  const f0 = kind === "low" ? 120 : 330;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(kind === "low" ? 48 : 180, t + (kind === "low" ? 0.35 : 0.12));
  g.gain.setValueAtTime((kind === "low" ? 1 : 0.6) * vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + (kind === "low" ? 0.5 : 0.18));
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + 0.55);
  // stick slap noise
  const len = 0.05, buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 3;
  const n = a.createBufferSource(), ng = a.createGain(), hp = a.createBiquadFilter();
  hp.type = "highpass"; hp.frequency.value = kind === "low" ? 800 : 2500;
  ng.gain.value = (kind === "low" ? 0.25 : 0.5) * vol;
  n.buffer = buf; n.connect(hp).connect(ng).connect(a.destination); n.start(t);
}

export function pop() {
  const a = ctx(), t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(700 + Math.random() * 300, t);
  o.frequency.exponentialRampToValueAtTime(140, t + 0.12);
  g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.15);
}

export function vibrate(ms = 12) {
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (ua && !ua.hasBeenActive) return;
  try { navigator.vibrate?.(ms); } catch { /* not supported */ }
}

/** Shared audio context for music and sound effects. */
export const audio = () => ctx();

export function fireworks(ms = 3500) {
  if (reduced()) return;
  const end = Date.now() + ms;
  const colors = ["#ffd166", "#ff5d8f", "#f29d38", "#8fd3ff", "#ffffff", "#c2185b"];
  const iv = setInterval(() => {
    if (Date.now() > end) { clearInterval(iv); return; }
    confetti({
      particleCount: 70, spread: 360, startVelocity: 30, ticks: 95, gravity: 0.75, decay: 0.92, scalar: 1.1,
      origin: { x: 0.1 + Math.random() * 0.8, y: 0.12 + Math.random() * 0.35 }, colors, shapes: ["star", "circle"], zIndex: 80,
    });
  }, 300);
}

/** Soft temple-bell chime. */
export function chime() {
  const a = ctx(), t = a.currentTime;
  [880, 1320, 1760].forEach((f, i) => {
    const o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + i * 0.04);
    g.gain.exponentialRampToValueAtTime(0.16 / (i + 1), t + i * 0.04 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    o.connect(g).connect(a.destination); o.start(t + i * 0.04); o.stop(t + 1.9);
  });
}

/** Camera shutter click. */
export function shutter() {
  const a = ctx(), t = a.currentTime, len = 0.09;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 2;
  const n = a.createBufferSource(), hp = a.createBiquadFilter(), g = a.createGain();
  hp.type = "highpass"; hp.frequency.value = 1800; g.gain.value = 0.5;
  n.buffer = buf; n.connect(hp).connect(g).connect(a.destination); n.start(t);
}

function noise(a: AudioContext, secs: number, curve = 3) {
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * secs), a.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** curve;
  return buf;
}

/** Clapboard snap. */
export function clap() {
  const a = ctx(), t = a.currentTime;
  const n = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.8; g.gain.value = 1.2;
  n.buffer = noise(a, 0.12, 6); n.connect(bp).connect(g).connect(a.destination); n.start(t);
  const o = a.createOscillator(), og = a.createGain();
  o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.12);
  og.gain.setValueAtTime(0.6, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
  o.connect(og).connect(a.destination); o.start(t); o.stop(t + 0.16);
}

/** Classic film-leader countdown beep. */
export function beep(freq = 1000, dur = 0.12) {
  const a = ctx(), t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = "sine"; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
  g.gain.setValueAtTime(0.25, t + dur - 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}

/** Filmy "dhishoom" punch: low thump plus a whoosh. */
export function dhishoom() {
  const a = ctx(), t = a.currentTime;
  const o = a.createOscillator(), g = a.createGain();
  o.type = "sine"; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.4);
  g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.46);
  const n = a.createBufferSource(), lp = a.createBiquadFilter(), ng = a.createGain();
  lp.type = "lowpass"; lp.frequency.setValueAtTime(4000, t); lp.frequency.exponentialRampToValueAtTime(300, t + 0.35);
  ng.gain.value = 0.35; n.buffer = noise(a, 0.4, 2); n.connect(lp).connect(ng).connect(a.destination); n.start(t);
}

/** Dandiya stick click, schedulable. */
export function tik(when?: number, vol = 0.4) {
  const a = ctx(), t = when ?? a.currentTime;
  const n = a.createBufferSource(), hp = a.createBiquadFilter(), g = a.createGain();
  hp.type = "highpass"; hp.frequency.value = 3000; g.gain.value = vol;
  n.buffer = noise(a, 0.04, 8); n.connect(hp).connect(g).connect(a.destination); n.start(t);
}
