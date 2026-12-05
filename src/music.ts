// Original soundtrack, generated live in the browser (no audio files):
// 0 Sitar Sunrise · 1 Dhol Dhamaka · 2 Garba Night
import { audio, dhol, tik } from "./fx";

type Snap = { on: boolean; track: number };
let snap: Snap = { on: false, track: 0 };
const listeners = new Set<() => void>();
export const subscribeMusic = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const musicSnapshot = () => snap;
const update = (s: Partial<Snap>) => { snap = { ...snap, ...s }; listeners.forEach((f) => f()); };
let stopFn: (() => void) | null = null;

export function musicWanted() {
  try { return localStorage.getItem("sv-music") !== "off"; } catch { return true; }
}
function savedTrack() {
  try { return Math.min(2, Math.max(0, Number(localStorage.getItem("sv-track") || 0) || 0)); } catch { return 0; }
}

const SA = 261.63;
const YAMAN = [0, 2, 4, 6, 7, 9, 11], PENTA = [0, 2, 4, 7, 9], KAFI = [0, 2, 3, 5, 7, 9, 10];
const freq = (scale: number[], deg: number) => {
  const n = scale.length, oct = Math.floor(deg / n);
  return SA * 2 ** ((scale[((deg % n) + n) % n] + 12 * oct) / 12);
};
const rand = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

const cache = new Map<string, AudioBuffer>();
function pluck(a: AudioContext, f: number, decay: number, secs: number) {
  const key = `${f.toFixed(2)}|${decay}|${secs}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const sr = a.sampleRate, len = Math.floor(sr * secs);
  const buf = a.createBuffer(1, len, sr), out = buf.getChannelData(0);
  const N = Math.max(2, Math.round(sr / f)), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let i = 0;
  for (let n = 0; n < len; n++) {
    const j = (i + 1) % N, v = ring[i];
    out[n] = v; ring[i] = decay * 0.5 * (v + ring[j]); i = j;
  }
  const fade = Math.floor(sr * 0.06);
  for (let n = 0; n < fade; n++) out[len - 1 - n] *= n / fade;
  cache.set(key, buf);
  return buf;
}

function stopInternal() {
  stopFn?.(); stopFn = null;
}

export function startMusic(track = savedTrack()) {
  if (snap.on && snap.track === track) return;
  if (snap.on) stopInternal();
  let a: AudioContext;
  try { a = audio(); } catch { return; }
  try { localStorage.setItem("sv-music", "on"); localStorage.setItem("sv-track", String(track)); } catch { /* ignore */ }
  update({ on: true, track });

  const master = a.createGain();
  master.gain.setValueAtTime(0, a.currentTime);
  master.gain.linearRampToValueAtTime(0.3, a.currentTime + 2);
  const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3400;
  const delay = a.createDelay(1.5); delay.delayTime.value = track === 0 ? 0.42 : 0.27;
  const fb = a.createGain(); fb.gain.value = 0.3;
  const wet = a.createGain(); wet.gain.value = 0.28;
  lp.connect(master); lp.connect(delay); delay.connect(fb).connect(delay); delay.connect(wet).connect(master);
  master.connect(a.destination);
  const note = (f: number, t: number, gain: number, decay = 0.995, secs = 2.2) => {
    const s = a.createBufferSource(); s.buffer = pluck(a, f, decay, secs);
    const g = a.createGain(); g.gain.value = gain;
    s.connect(g).connect(lp); s.start(t);
  };

  let next = a.currentTime + 0.15, step = 0, deg = 7, phraseLeft = 8;
  let live = true;
  const tick = () => {
    if (!live) return;
    if (next < a.currentTime) next = a.currentTime + 0.05; // tab was in the background
    while (next < a.currentTime + 0.4) {
      if (track === 0) {
        note([98.0, 130.81, 130.81, 65.41][step % 4], next, 0.22, 0.9985, 3.2);
        if (Math.random() > 0.22) {
          if (phraseLeft <= 0) { deg = Math.random() < 0.6 ? 7 : 4; phraseLeft = 6 + Math.floor(Math.random() * 6); note(freq(YAMAN, deg), next, 0.42, 0.996, 2.6); }
          else { deg = Math.min(11, Math.max(2, deg + rand([-2, -1, -1, 0, 1, 1, 2]))); note(freq(YAMAN, deg), next, 0.3 + Math.random() * 0.18); }
        }
        phraseLeft--; step++; next += 0.62;
      } else if (track === 1) {
        const s = step % 8;
        if (s === 0 || s === 3 || s === 4 || s === 6) dhol("low", next, 0.32);
        if (s === 2 || s === 5 || s === 7) dhol("high", next, 0.22);
        if (s === 0) note(130.81, next, 0.32, 0.997, 1.6);
        if (s === 4) note(98.0, next, 0.28, 0.997, 1.6);
        if (s % 2 === 0 && Math.random() > 0.3) { deg = Math.min(10, Math.max(3, deg + rand([-2, -1, 1, 1, 2]))); note(freq(PENTA, deg), next, 0.25, 0.994, 1.4); }
        step++; next += 0.27;
      } else {
        const s = step % 6;
        if (s === 0) dhol("low", next, 0.36);
        if (s === 3) dhol("low", next, 0.24);
        if (s === 2 || s === 5) dhol("high", next, 0.18);
        if (s === 0 || s === 3) tik(next, 0.22);
        if (step % 12 === 0) note(130.81, next, 0.22, 0.9985, 3);
        if (s % 3 === 0 || Math.random() > 0.62) { deg = Math.min(11, Math.max(3, deg + rand([-2, -1, -1, 1, 1, 2]))); note(freq(KAFI, deg), next, 0.27, 0.995, 1.8); }
        step++; next += 0.24;
      }
    }
  };
  tick();
  const iv = setInterval(tick, 110);
  stopFn = () => {
    live = false; clearInterval(iv);
    const t = a.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0, t + 0.5);
    setTimeout(() => { try { master.disconnect(); } catch { /* already gone */ } }, 800);
  };
}

export function stopMusic() {
  if (!snap.on) return;
  stopInternal(); update({ on: false });
  try { localStorage.setItem("sv-music", "off"); } catch { /* ignore */ }
}
