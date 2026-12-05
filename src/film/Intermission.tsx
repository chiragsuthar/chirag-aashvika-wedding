import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { CHARACTERS, CQUIZ, DIALOGUES } from "../copy";
import { useI18n } from "../i18n";
import { audio, burst, dhishoom, dhol, pop, shower, tik, vibrate } from "../fx";
import { Bulbs, copyText, useToast } from "./ui";

function GameHead({ emoji, title, desc }: { emoji: string; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-[3px] border-ink bg-yellow text-2xl shadow-[3px_3px_0_var(--color-ink)]">{emoji}</span>
      <div className="min-w-0"><h3 className="font-display text-2xl leading-tight text-pink">{title}</h3><p className="text-sm text-ink/75">{desc}</p></div>
    </div>
  );
}

function GameCard({ children, tilt }: { children: ReactNode; tilt: number }) {
  return (
    <motion.div initial={{ y: 50, opacity: 0, rotate: tilt * 2 }} whileInView={{ y: 0, opacity: 1, rotate: tilt }} viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 110, damping: 16 }} className="card min-w-0 p-5 sm:p-6">{children}</motion.div>
  );
}

/* ================= Laddoo Catch ================= */
type Item = { x: number; y: number; vy: number; kind: 0 | 1 | 2; rot: number; vr: number }; // laddoo, jalebi, chappal
type Pop = { x: number; y: number; txt: string; life: number };

function drawLaddoo(g: CanvasRenderingContext2D, x: number, y: number) {
  const gr = g.createRadialGradient(x - 5, y - 5, 2, x, y, 15);
  gr.addColorStop(0, "#ffe08a"); gr.addColorStop(0.55, "#f6a623"); gr.addColorStop(1, "#c46a05");
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fill();
  g.lineWidth = 2.5; g.strokeStyle = "#1a0a26"; g.stroke();
  g.fillStyle = "#fff6d0";
  for (const [dx, dy] of [[-5, -3], [4, -6], [6, 3], [-2, 6], [-7, 4], [1, 0]]) { g.beginPath(); g.arc(x + dx, y + dy, 1.4, 0, Math.PI * 2); g.fill(); }
}
function drawJalebi(g: CanvasRenderingContext2D, x: number, y: number, rot: number) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath();
  for (let a = 0; a < Math.PI * 5; a += 0.2) { const r = 2 + a * 2.1, px = Math.cos(a) * r, py = Math.sin(a) * r; if (a === 0) g.moveTo(px, py); else g.lineTo(px, py); }
  g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = "#1a0a26"; g.lineWidth = 8; g.stroke();
  g.strokeStyle = "#ff9d1c"; g.lineWidth = 5; g.stroke();
  g.strokeStyle = "rgba(255,240,180,.7)"; g.lineWidth = 1.5; g.stroke();
  g.restore();
}
function drawChappal(g: CanvasRenderingContext2D, x: number, y: number, rot: number) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = "#8b5a2b"; g.strokeStyle = "#1a0a26"; g.lineWidth = 2.5;
  g.beginPath(); g.ellipse(0, 0, 11, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#e8361f"; g.lineWidth = 4; g.lineCap = "round";
  g.beginPath(); g.moveTo(-9, 2); g.lineTo(0, -12); g.lineTo(9, 2); g.stroke();
  g.restore();
}
function drawThali(g: CanvasRenderingContext2D, x: number, y: number, w: number) {
  const gr = g.createLinearGradient(x - w / 2, y - 8, x + w / 2, y + 8);
  gr.addColorStop(0, "#fafafa"); gr.addColorStop(0.5, "#c9c9c9"); gr.addColorStop(1, "#f2f2f2");
  g.fillStyle = gr; g.strokeStyle = "#1a0a26"; g.lineWidth = 3;
  g.beginPath(); g.ellipse(x, y, w / 2, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#d4a24c"; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, w / 2 - 7, 7, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#c2410c"; g.beginPath(); g.ellipse(x, y - 3, 8, 4, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffcf5a"; g.beginPath(); g.ellipse(x, y - 11, 2.8, 5.5, 0, 0, Math.PI * 2); g.fill();
}

function LaddooCatch() {
  const { t, d } = useI18n();
  const cv = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"idle" | "play" | "over">("idle");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem("sv-laddoo") || 0) || 0; } catch { return 0; } });
  const G = useRef({ items: [] as Item[], pops: [] as Pop[], px: 0.5, last: 0, spawn: 0.5, score: 0, lives: 3, shake: 0, playing: false, drawn: false });

  const end = useCallback(() => {
    const S = G.current; S.playing = false; setState("over");
    setBest((b) => { const nb = Math.max(b, S.score); try { localStorage.setItem("sv-laddoo", String(nb)); } catch { /* ignore */ } return nb; });
    if (S.score >= 25) shower(1500);
  }, []);

  useEffect(() => {
    const c = cv.current!; const g = c.getContext("2d")!;
    let raf = 0;
    const loop = (ts: number) => {
      const S = G.current, dpr = devicePixelRatio || 1, r = c.getBoundingClientRect(), W = r.width, H = r.height;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); S.drawn = false; }
      const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
      if (!S.playing && !S.pops.length && S.drawn) { raf = requestAnimationFrame(loop); return; }
      const plateW = Math.min(120, W * 0.28), plateY = H - 30, px = S.px * W;
      if (S.playing) {
        const speed = 1 + S.score / 35;
        S.spawn -= dt;
        if (S.spawn <= 0) {
          S.spawn = Math.max(0.32, 0.85 - S.score / 110);
          const rr = Math.random();
          const kind: Item["kind"] = rr < 0.2 + Math.min(0.18, S.score / 160) ? 2 : rr < 0.5 ? 1 : 0;
          S.items.push({ x: 24 + Math.random() * (W - 48), y: -30, vy: (130 + Math.random() * 70) * speed, kind, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 5 });
        }
        for (const it of S.items) { it.y += it.vy * dt; it.rot += it.vr * dt; }
        S.items = S.items.filter((it) => {
          if (it.y > plateY - 18 && it.y < plateY + 14 && Math.abs(it.x - px) < plateW / 2 + 12) {
            if (it.kind === 2) {
              S.lives--; S.shake = 0.35; setLives(S.lives); vibrate(70);
              try { dhishoom(); } catch { /* audio blocked */ }
              S.pops.push({ x: it.x, y: plateY - 40, txt: "💥", life: 1 });
              if (S.lives <= 0) end();
            } else {
              const pts = it.kind === 1 ? 2 : 1; S.score += pts; setScore(S.score);
              try { pop(); } catch { /* audio blocked */ }
              S.pops.push({ x: it.x, y: plateY - 40, txt: `+${pts}`, life: 1 });
            }
            return false;
          }
          return it.y < H + 40;
        });
      }
      for (const pp of S.pops) { pp.life -= dt * 1.4; pp.y -= 50 * dt; }
      S.pops = S.pops.filter((pp) => pp.life > 0);
      S.shake = Math.max(0, S.shake - dt);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.save();
      if (S.shake > 0) g.translate((Math.random() - 0.5) * 36 * S.shake, (Math.random() - 0.5) * 24 * S.shake);
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#3b0f6e"); bg.addColorStop(1, "#13051f");
      g.fillStyle = bg; g.fillRect(-20, -20, W + 40, H + 40);
      g.fillStyle = "rgba(255,210,63,.07)";
      for (let k = 0; k < 5; k++) { const bx = W * ((k + 0.5) / 5); g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx - 70, H); g.lineTo(bx + 70, H); g.fill(); }
      for (const it of S.items) { if (it.kind === 0) drawLaddoo(g, it.x, it.y); else if (it.kind === 1) drawJalebi(g, it.x, it.y, it.rot); else drawChappal(g, it.x, it.y, it.rot); }
      drawThali(g, px, plateY, plateW);
      g.textAlign = "center"; g.font = "800 22px Outfit, sans-serif";
      for (const pp of S.pops) { g.globalAlpha = Math.max(0, pp.life); g.fillStyle = "#ffd23f"; g.fillText(pp.txt, pp.x, pp.y); }
      g.globalAlpha = 1;
      g.restore();
      S.drawn = true;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [end]);

  useEffect(() => {
    if (state !== "play") return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const S = G.current; S.px = Math.min(0.94, Math.max(0.06, S.px + (e.key === "ArrowLeft" ? -0.07 : 0.07)));
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [state]);

  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    G.current.px = Math.min(0.94, Math.max(0.06, (e.clientX - r.left) / r.width)); G.current.drawn = false;
  };
  const start = () => {
    Object.assign(G.current, { items: [], pops: [], spawn: 0.5, score: 0, lives: 3, shake: 0, playing: true, drawn: false });
    setScore(0); setLives(3); setState("play");
  };

  return (
    <>
      <GameHead emoji="🍬" title={t("catchTitle")} desc={t("catchDesc")} />
      <div className="mt-4 flex items-center justify-between gap-2 text-sm font-bold">
        <span>⭐ {t("score")}: {d(score)}</span>
        <span aria-label={`${lives}/3`}>{"❤️".repeat(lives)}{"🖤".repeat(3 - lives)}</span>
        <span>🏆 {t("best")}: {d(best)}</span>
      </div>
      <div className="relative mt-2 h-80 overflow-hidden rounded-2xl border-[3px] border-ink">
        <canvas ref={cv} onPointerMove={move} onPointerDown={move} className="absolute inset-0 h-full w-full touch-none" aria-label={t("catchTitle")} />
        {state !== "play" && (
          <div className="absolute inset-0 grid place-items-center bg-black/35 p-4 text-center">
            <div>
              {state === "over" && <p className="font-display mb-3 text-2xl text-yellow drop-shadow-[2px_2px_0_var(--color-ink)]">{t("gameOver")} · {d(score)}</p>}
              <motion.button type="button" onClick={start} whileTap={{ scale: 0.92 }} className="btn btn-yellow">▶ {state === "over" ? t("again") : t("start")}</motion.button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ================= Garba Beat Challenge ================= */
const BPM = 108, BEAT = 60 / BPM, SPEED = 230, HITX = 52;
const BARS = [[0, 1, 2], [0, 1, 2], [0, 1, 1.5, 2], [0, 1, 2], [0, 0.5, 1, 2], [0, 1, 2, 3], [0, 1, 1.5, 2, 2.5], [0, 1, 2]];
const CHART = BARS.flatMap((b, i) => b.map((x) => (i * 4 + x) * BEAT));

function GarbaBeat() {
  const { t, d } = useI18n();
  const cv = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"idle" | "play" | "done">("idle");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [judge, setJudge] = useState<{ k: number; txt: string; color: string } | null>(null);
  const G = useRef({ start: 0, notes: [] as { t: number; hit: 0 | 1 | 2 | 3 }[], score: 0, combo: 0, playing: false, flash: 0 });
  const jk = useRef(0);

  const begin = () => {
    let a: AudioContext;
    try { a = audio(); } catch { return; }
    const start = a.currentTime + 1.4;
    const notes = CHART.map((x) => ({ t: start + x, hit: 0 as const }));
    try {
      tik(start - 2 * BEAT, 0.6); tik(start - BEAT, 0.6);
      notes.forEach((n) => dhol("low", n.t, 0.5));
    } catch { /* audio blocked */ }
    G.current = { start, notes, score: 0, combo: 0, playing: true, flash: 0 };
    setScore(0); setCombo(0); setJudge(null); setState("play");
  };
  const hit = useCallback(() => {
    const S = G.current;
    if (!S.playing) return;
    let now: number;
    try { now = audio().currentTime; tik(undefined, 0.5); } catch { return; }
    let best: (typeof S.notes)[number] | null = null, bd = 9;
    for (const n of S.notes) { if (n.hit) continue; const dd = Math.abs(n.t - now); if (dd < bd) { bd = dd; best = n; } }
    const show = (txt: string, color: string) => setJudge({ k: ++jk.current, txt, color });
    if (best && bd <= 0.09) { best.hit = 1; S.score += 3; S.combo++; S.flash = 1; show(t("perfect"), "#ffd23f"); }
    else if (best && bd <= 0.17) { best.hit = 2; S.score += 1; S.combo++; S.flash = 0.6; show(t("good"), "#00b3a4"); }
    else { S.combo = 0; show(t("miss"), "#ff2e88"); }
    setScore(S.score); setCombo(S.combo); vibrate(10);
  }, [t]);

  useEffect(() => {
    const c = cv.current!; const g = c.getContext("2d")!;
    let raf = 0;
    const loop = () => {
      const S = G.current, dpr = devicePixelRatio || 1, r = c.getBoundingClientRect(), W = r.width, H = r.height;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      let now = 0;
      if (S.start) { try { now = audio().currentTime; } catch { /* no audio */ } }
      if (S.playing) {
        for (const n of S.notes) if (!n.hit && now - n.t > 0.17) { n.hit = 3; S.combo = 0; setCombo(0); }
        if (now > S.notes[S.notes.length - 1].t + 0.9) { S.playing = false; setState("done"); }
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "#13051f"; g.fillRect(0, 0, W, H);
      const cy = H / 2;
      g.strokeStyle = "rgba(255,243,220,.18)"; g.setLineDash([8, 10]); g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, cy); g.lineTo(W, cy); g.stroke(); g.setLineDash([]);
      S.flash = Math.max(0, S.flash - 0.05);
      g.fillStyle = "rgba(255,210,63,.14)"; g.beginPath(); g.arc(HITX, cy, 27 + S.flash * 7, 0, Math.PI * 2); g.fill();
      g.lineWidth = 5; g.strokeStyle = S.flash > 0 ? "#ffd23f" : "#fff3dc"; g.stroke();
      if (S.start) {
        g.textAlign = "center"; g.textBaseline = "middle"; g.font = "19px sans-serif";
        for (const n of S.notes) {
          if (n.hit === 1 || n.hit === 2) continue;
          const x = HITX + (n.t - now) * SPEED;
          if (x < -40 || x > W + 40) continue;
          g.fillStyle = n.hit === 3 ? "rgba(255,255,255,.22)" : "#ff2e88"; g.strokeStyle = "#1a0a26"; g.lineWidth = 3;
          g.beginPath(); g.arc(x, cy, 21, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillText("👏", x, cy + 1);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (state !== "play") return;
    const key = (e: KeyboardEvent) => { if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); hit(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [state, hit]);
  useEffect(() => { if (state === "done" && score / (CHART.length * 3) >= 0.75) shower(1500); }, [state, score]);

  const pct = score / (CHART.length * 3);
  return (
    <>
      <GameHead emoji="🥁" title={t("beatTitle")} desc={t("beatDesc")} />
      <div className="mt-4 flex justify-between text-sm font-bold"><span>⭐ {t("score")}: {d(score)}</span><span>🔥 {t("combo")}: {d(combo)}</span></div>
      <div className="relative mt-2 h-40 overflow-hidden rounded-2xl border-[3px] border-ink" onPointerDown={state === "play" ? hit : undefined}>
        <canvas ref={cv} className="absolute inset-0 h-full w-full" aria-label={t("beatTitle")} />
        <AnimatePresence>
          {judge && state === "play" && (
            <motion.p key={judge.k} initial={{ y: 10, opacity: 0, scale: 0.6 }} animate={{ y: -6, opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="font-display pointer-events-none absolute top-3 left-24 text-2xl drop-shadow-[2px_2px_0_#000]" style={{ color: judge.color }}>{judge.txt}</motion.p>
          )}
        </AnimatePresence>
        {state !== "play" && (
          <div className="absolute inset-0 grid place-items-center bg-black/45 p-3 text-center">
            <div>
              {state === "done" && <p className="font-display mb-2 text-lg text-yellow">{d(score)}/{d(CHART.length * 3)} · {t(pct >= 0.75 ? "beatHigh" : pct >= 0.4 ? "beatMid" : "beatLow")}</p>}
              <motion.button type="button" onClick={begin} whileTap={{ scale: 0.92 }} className="btn btn-yellow btn-sm">▶ {state === "done" ? t("again") : t("start")}</motion.button>
            </div>
          </div>
        )}
      </div>
      <motion.button type="button" disabled={state !== "play"} whileTap={{ scale: 0.92 }}
        onPointerDown={(e) => { e.preventDefault(); hit(); }} className="btn btn-pink mt-4 w-full !py-4 !text-2xl">👏 {t("tap")}</motion.button>
    </>
  );
}

/* ================= Which wedding character are you? ================= */
function shuffle<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

function CharacterQuiz() {
  const { t, p, d } = useI18n();
  const toast = useToast();
  const [qi, setQi] = useState(-1);
  const [tally, setTally] = useState([0, 0, 0, 0]);
  const [res, setRes] = useState(0);
  const [orders, setOrders] = useState<number[][]>([]);
  const begin = () => { setOrders(CQUIZ.map(() => shuffle([0, 1, 2, 3]))); setTally([0, 0, 0, 0]); setQi(0); };
  const pick = (k: number, e: MouseEvent) => {
    const nt = tally.map((v, i) => (i === k ? v + 1 : v));
    setTally(nt);
    try { pop(); } catch { /* audio blocked */ }
    if (qi + 1 >= CQUIZ.length) {
      const max = Math.max(...nt), tops = nt.flatMap((v, i) => (v === max ? [i] : []));
      setRes(tops[Math.floor(Math.random() * tops.length)]); setQi(CQUIZ.length);
      burst(e.clientX, e.clientY, 80);
    } else setQi(qi + 1);
  };
  const share = async () => {
    const ch = CHARACTERS[res];
    const text = `${t("youAre")} ${p(ch.name)} ${ch.e} · ${t("shubh")} · ${location.href}`;
    if (navigator.share) { try { await navigator.share({ text }); } catch { /* cancelled */ } return; }
    toast.show((await copyText(text)) ? t("copied") : t("copyFail"));
  };
  const ch = CHARACTERS[res];
  return (
    <>
      <GameHead emoji="🎭" title={t("quizTitle2")} desc={t("quizDesc2")} />
      <div className="mt-4 min-h-64">
        <AnimatePresence mode="wait">
          {qi === -1 && (
            <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid place-items-center gap-4 py-8">
              <div className="flex gap-2 text-4xl">{CHARACTERS.map((c) => <motion.span key={c.e} animate={{ y: [0, -8, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: Math.random() }}>{c.e}</motion.span>)}</div>
              <button type="button" onClick={begin} className="btn btn-pink">▶ {t("start")}</button>
            </motion.div>
          )}
          {qi >= 0 && qi < CQUIZ.length && orders.length > 0 && (
            <motion.div key={qi} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} className="grid gap-3">
              <div className="flex gap-1.5">{CQUIZ.map((_, i) => <span key={i} className={`h-2 flex-1 rounded-full border border-ink ${i <= qi ? "bg-pink" : "bg-paper-2"}`} />)}</div>
              <p className="font-display text-xl">{p(CQUIZ[qi].q)}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {orders[qi].map((k) => (
                  <motion.button key={k} type="button" onClick={(e) => pick(k, e)} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}
                    className="cursor-pointer rounded-2xl border-[3px] border-ink bg-white px-4 py-3 text-left font-semibold shadow-[3px_3px_0_var(--color-ink)] hover:bg-yellow">
                    {p(CQUIZ[qi].a[k])}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
          {qi === CQUIZ.length && (
            <motion.div key="r" initial={{ scale: 0.7, opacity: 0, rotate: -4 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 14 }}
              className="grid justify-items-center gap-2 rounded-2xl border-[3px] border-ink bg-yellow p-5 text-center shadow-[4px_4px_0_var(--color-ink)]">
              <p className="text-sm font-bold text-ink/70">{t("youAre")}</p>
              <motion.span animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 1, repeat: Infinity, repeatDelay: 1 }} className="text-6xl">{ch.e}</motion.span>
              <p className="font-display text-3xl text-pink">{p(ch.name)}</p>
              <p className="font-semibold">{p(ch.desc)}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={share} className="btn btn-pink btn-sm">📤 {t("shareResult")}</button>
                <button type="button" onClick={begin} className="btn btn-paper btn-sm">↺ {t("again")}</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {toast.node}
    </>
  );
}

/* ================= Filmy Dialogue Machine ================= */
function DialogueMachine() {
  const { t, p, lang } = useI18n();
  const [i, setI] = useState<number | null>(null);
  const [k, setK] = useState(0);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  const say = () => {
    setI((cur) => { let n = Math.floor(Math.random() * DIALOGUES.length); if (n === cur) n = (n + 1) % DIALOGUES.length; return n; });
    setK((x) => x + 1);
    try { dhishoom(); } catch { /* audio blocked */ }
    vibrate(40);
  };
  const speak = () => {
    if (i === null || !canSpeak) return;
    const u = new SpeechSynthesisUtterance(p(DIALOGUES[i]));
    u.lang = { gu: "gu-IN", hi: "hi-IN", en: "en-IN" }[lang]; u.rate = 0.92; u.pitch = 0.75;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  return (
    <>
      <GameHead emoji="🎬" title={t("dlgTitle")} desc={t("dlgDesc")} />
      <motion.div key={k} animate={k ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}
        className="relative mt-4 grid min-h-52 place-items-center overflow-hidden rounded-2xl border-[3px] border-ink p-6 text-center"
        style={{ background: "repeating-conic-gradient(from 0deg, #ffd23f 0deg 6deg, #ffbf1f 6deg 12deg)" }}>
        {i === null ? (
          <motion.span animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 1.2, repeat: Infinity }} className="text-6xl">🎬</motion.span>
        ) : (
          <motion.p initial={{ scale: 3, rotate: -10, opacity: 0 }} animate={{ scale: 1, rotate: -2, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}
            className="font-display rounded-[28px] border-[3px] border-ink bg-cream px-5 py-4 text-xl leading-snug shadow-[5px_5px_0_var(--color-ink)] sm:text-2xl">
            “{p(DIALOGUES[i])}”
          </motion.p>
        )}
      </motion.div>
      <div className="mt-4 flex flex-wrap gap-3">
        <motion.button type="button" onClick={say} whileTap={{ scale: 0.9, rotate: -3 }} className="btn btn-pink">💥 {t("dlgBtn")}</motion.button>
        {i !== null && canSpeak && <button type="button" onClick={speak} className="btn btn-paper">🔊 {t("speak")}</button>}
      </div>
    </>
  );
}

const DECOR = [
  { e: "🍿", x: "4%", y: "8%", r: -12 }, { e: "🥤", x: "88%", y: "6%", r: 10 }, { e: "🍿", x: "93%", y: "48%", r: 18 },
  { e: "🎟️", x: "2%", y: "52%", r: -20 }, { e: "🍿", x: "8%", y: "90%", r: 8 }, { e: "⭐", x: "85%", y: "92%", r: -6 },
];

export function Intermission() {
  const { t } = useI18n();
  return (
    <section id="intermission" className="relative overflow-hidden bg-pink py-24">
      <div aria-hidden className="halftone pointer-events-none absolute inset-0 opacity-50" />
      {DECOR.map((dd, i) => <span key={i} aria-hidden className="pointer-events-none absolute text-6xl opacity-40" style={{ left: dd.x, top: dd.y, rotate: `${dd.r}deg` }}>{dd.e}</span>)}
      <div className="gutter relative mx-auto max-w-6xl">
        <motion.div initial={{ scale: 0.8, rotate: -3, opacity: 0 }} whileInView={{ scale: 1, rotate: -1, opacity: 1 }} viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 160, damping: 13 }}
          className="relative mx-auto max-w-xl rounded-[26px] border-4 border-ink bg-night px-6 py-7 text-center shadow-[10px_10px_0_var(--color-ink)]">
          <Bulbs />
          <p className="font-display relative text-[clamp(2.2rem,7vw,3.6rem)] leading-none text-yellow">🍿 {t("interKicker")}</p>
          <p className="relative mt-2 font-bold text-paper">{t("interTitle")}</p>
        </motion.div>
        <div className="mt-12 grid gap-7 md:grid-cols-2">
          <GameCard tilt={-1}><LaddooCatch /></GameCard>
          <GameCard tilt={1}><GarbaBeat /></GameCard>
          <GameCard tilt={1}><CharacterQuiz /></GameCard>
          <GameCard tilt={-1}><DialogueMachine /></GameCard>
        </div>
      </div>
    </section>
  );
}
