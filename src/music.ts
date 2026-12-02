// Original ambient music, generated live: a tanpura drone plus a gentle plucked
// melody in a Yaman-like scale (Karplus-Strong string synthesis). No audio files.
import { audio } from "./fx";

const listeners = new Set<() => void>();
let on = false;
let stopFn: (() => void) | null = null;
export const subscribeMusic = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const isMusicOn = () => on;
const emit = () => listeners.forEach((f) => f());

export function musicWanted() {
  try { return localStorage.getItem("ca-music") !== "off"; } catch { return true; }
}

const SA = 261.63; // C4
const YAMAN = [0, 2, 4, 6, 7, 9, 11];
const freqOf = (deg: number) => {
  const oct = Math.floor(deg / 7);
  return SA * 2 ** ((YAMAN[((deg % 7) + 7) % 7] + 12 * oct) / 12);
};

const cache = new Map<string, AudioBuffer>();
function pluck(a: AudioContext, freq: number, decay: number, secs: number) {
  const key = `${freq.toFixed(2)}|${decay}|${secs}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const sr = a.sampleRate, len = Math.floor(sr * secs);
  const buf = a.createBuffer(1, len, sr), out = buf.getChannelData(0);
  const N = Math.max(2, Math.round(sr / freq)), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let i = 0;
  for (let n = 0; n < len; n++) {
    const j = (i + 1) % N, v = ring[i];
    out[n] = v;
    ring[i] = decay * 0.5 * (v + ring[j]);
    i = j;
  }
  const fade = Math.floor(sr * 0.06);
  for (let n = 0; n < fade; n++) out[len - 1 - n] *= n / fade;
  cache.set(key, buf);
  return buf;
}

export function startMusic() {
  if (on) return;
  let a: AudioContext;
  try { a = audio(); } catch { return; }
  on = true; emit();
  try { localStorage.setItem("ca-music", "on"); } catch { /* ignore */ }

  const master = a.createGain();
  master.gain.setValueAtTime(0, a.currentTime);
  master.gain.linearRampToValueAtTime(0.32, a.currentTime + 2.5);
  const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3400;
  const delay = a.createDelay(1.5); delay.delayTime.value = 0.42;
  const fb = a.createGain(); fb.gain.value = 0.32;
  const wet = a.createGain(); wet.gain.value = 0.3;
  lp.connect(master); lp.connect(delay); delay.connect(fb).connect(delay); delay.connect(wet).connect(master);
  master.connect(a.destination);

  const note = (freq: number, t: number, gain: number, decay = 0.995, secs = 2.2) => {
    const s = a.createBufferSource(); s.buffer = pluck(a, freq, decay, secs);
    const g = a.createGain(); g.gain.value = gain;
    s.connect(g).connect(lp); s.start(t);
  };

  const beat = 0.62;
  const TANPURA = [98.0, 130.81, 130.81, 65.41]; // Pa · Sa · Sa · low Sa
  let next = a.currentTime + 0.15, step = 0, deg = 7, phraseLeft = 8;
  const tick = () => {
    if (next < a.currentTime) next = a.currentTime + 0.05; // tab was in the background
    while (next < a.currentTime + 0.4) {
      note(TANPURA[step % 4], next, 0.22, 0.9985, 3.2);
      if (Math.random() > 0.22) {
        if (phraseLeft <= 0) {
          deg = Math.random() < 0.6 ? 7 : 4;
          phraseLeft = 6 + Math.floor(Math.random() * 6);
          note(freqOf(deg), next, 0.42, 0.996, 2.6);
        } else {
          deg = Math.min(11, Math.max(2, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
          note(freqOf(deg), next, 0.3 + Math.random() * 0.18);
          if (Math.random() < 0.35) note(freqOf(deg + (Math.random() < 0.5 ? 1 : -1)), next + beat / 2, 0.22);
        }
      }
      phraseLeft--; step++; next += beat;
    }
  };
  tick();
  const iv = setInterval(tick, 120);
  stopFn = () => {
    clearInterval(iv);
    const t = a.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0, t + 0.6);
    setTimeout(() => { try { master.disconnect(); } catch { /* already gone */ } }, 900);
  };
}

export function stopMusic() {
  if (!on) return;
  on = false; stopFn?.(); stopFn = null; emit();
  try { localStorage.setItem("ca-music", "off"); } catch { /* ignore */ }
}
