import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import { GUEST_TYPES, KUNDLI_STEPS, QUESTIONS, SHIELD_RESULT } from "../content";
import { useI18n } from "../i18n";
import { burst, dhol, modakRain, pop, shower, vibrate } from "../fx";
import { art } from "./Icons";
import { SectionHead } from "./Plan";
import { Mehndi, Mojari } from "./Extras";
import { DareWheel, Quiz, ScratchCard } from "./Party";

function Tile({ className = "", children, tint, dark = false }: { className?: string; children: ReactNode; tint: string; dark?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 110, damping: 18 }}
      className={`relative flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] p-6 ring-1 ring-white/10 ${dark ? "on-dark" : ""} ${className}`}
      style={{ background: tint }}>
      {children}
    </motion.div>
  );
}

/* ---------- Rishtedaar Shield ---------- */
type Bubble = { id: number; q: number; x: number; dur: number };
const GAME_SECS = 20;
function Shield() {
  const { t, p, d } = useI18n();
  const [state, setState] = useState<"idle" | "play" | "over">("idle");
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(GAME_SECS);
  const idRef = useRef(0);

  useEffect(() => {
    if (state !== "play") return;
    const start = Date.now();
    let spawnT: ReturnType<typeof setTimeout>;
    const spawn = () => {
      const el = (Date.now() - start) / 1000;
      setBubbles((b) => [...b, { id: ++idRef.current, q: Math.floor(Math.random() * QUESTIONS.length), x: 4 + Math.random() * 56, dur: Math.max(2.6, 5.2 - el * 0.12) }]);
      spawnT = setTimeout(spawn, Math.max(380, 900 - el * 30));
    };
    spawn();
    const tick = setInterval(() => {
      const l = GAME_SECS - Math.floor((Date.now() - start) / 1000);
      setLeft(Math.max(0, l));
      if (l <= 0) { setState("over"); setBubbles([]); }
    }, 250);
    return () => { clearTimeout(spawnT); clearInterval(tick); };
  }, [state]);

  const hit = (id: number, e: MouseEvent) => {
    setBubbles((b) => b.filter((x) => x.id !== id));
    setScore((s) => s + 1);
    try { pop(); } catch { /* audio blocked */ }
    vibrate();
    burst(e.clientX, e.clientY, 14);
  };
  const begin = () => { setScore(0); setLeft(GAME_SECS); setBubbles([]); setState("play"); };
  const result = score < 6 ? 0 : score < 12 ? 1 : 2;
  useEffect(() => { if (state === "over" && result === 2) shower(1500); }, [state, result]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display lang-en-italic text-3xl font-bold text-accent">{t("shieldTitle")}</h3>
          <p className="mt-1 max-w-md text-fg/80">{t("shieldDesc")}</p>
        </div>
        <div className="flex gap-2 text-center text-sm">
          <div className="rounded-xl bg-black/25 px-3 py-1.5"><div className="font-latin text-2xl font-semibold text-accent tabular-nums">{d(score)}</div>{t("popped")}</div>
          <div className="rounded-xl bg-black/25 px-3 py-1.5"><div className="font-latin text-2xl font-semibold text-accent tabular-nums">{d(left)}</div>{t("time")}</div>
        </div>
      </div>
      <div className="relative mt-4 min-h-80 flex-1 overflow-hidden rounded-2xl bg-black/25 ring-1 ring-gold/25">
        {/* the "you" at the top that questions are trying to reach */}
        <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-rani/40 to-transparent" />
        <AnimatePresence>
          {state === "play" && bubbles.map((b) => (
            <motion.button key={b.id} type="button" onClick={(e) => hit(b.id, e)}
              initial={{ top: "100%", opacity: 0, rotate: -4 }} animate={{ top: "-20%", opacity: 1, rotate: 4 }}
              exit={{ scale: 1.8, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ top: { duration: b.dur, ease: "linear" }, rotate: { duration: b.dur }, opacity: { duration: 0.3 } }}
              onAnimationComplete={() => setBubbles((all) => all.filter((x) => x.id !== b.id))}
              style={{ left: `${b.x}%` }}
              className="absolute max-w-[60%] cursor-pointer rounded-2xl rounded-bl-sm bg-cream px-3 py-2 text-left text-sm font-semibold text-ink shadow-lg">
              {p(QUESTIONS[b.q])}
            </motion.button>
          ))}
        </AnimatePresence>
        {state !== "play" && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div>
              {state === "over" && <p className="font-display mb-4 text-2xl font-bold text-accent">{d(score)} · {p(SHIELD_RESULT[result])}</p>}
              <motion.button type="button" onClick={begin} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="btn-gold cursor-pointer rounded-full px-8 py-3 text-lg font-bold shadow-lg">
                {state === "over" ? t("again") : t("start")}
              </motion.button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- Dhol ---------- */
function Dhol() {
  const { t, d } = useI18n();
  const [beats, setBeats] = useState(0);
  const [speed, setSpeed] = useState(1.2);
  const [auto, setAuto] = useState(false);
  const last = useRef<number[]>([]);
  const side = useRef(false);

  const hitDhol = () => {
    side.current = !side.current;
    try { dhol(side.current ? "low" : "high"); } catch { /* audio blocked */ }
    vibrate(8);
    setBeats((b) => b + 1);
    const now = performance.now();
    last.current = [...last.current.slice(-4), now];
    if (last.current.length > 2) {
      const gaps = last.current.slice(1).map((v, i) => v - last.current[i]);
      const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      setSpeed(Math.min(1.6, Math.max(0.25, avg / 300)));
    }
  };
  useEffect(() => {
    if (!auto) return;
    // dha . dhin dhin | dha . dhin dhin
    const pattern = ["low", null, "high", "high", "low", null, "high", "high"] as const;
    let i = 0;
    const iv = setInterval(() => { const s = pattern[i++ % pattern.length]; if (s) { try { dhol(s); } catch { /* */ } setBeats((b) => b + 1); } }, 150);
    setSpeed(0.35);
    return () => { clearInterval(iv); setSpeed(1.2); };
  }, [auto]);
  const dancing = beats > 0 || auto;

  return (
    <>
      <h3 className="font-display lang-en-italic text-3xl font-bold text-fg">{t("dholTitle")}</h3>
      <p className="mt-1 text-fg/85">{t("dholDesc")}</p>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-6">
        <motion.img src={art("garba")} alt="" className="h-28 invert"
          animate={dancing ? { y: [0, -14, 0], rotate: [-6, 6, -6] } : {}}
          transition={{ duration: speed, repeat: Infinity, ease: "easeInOut" }} />
        <motion.button type="button" onPointerDown={hitDhol} whileTap={{ scale: 0.88, rotate: -6 }}
          className="grid h-36 w-36 cursor-pointer place-items-center rounded-full bg-cream shadow-[0_0_0_8px_rgba(255,255,255,.15),0_20px_40px_-10px_rgba(0,0,0,.6)]" aria-label={t("dholTitle")}>
          <img src={art("dhol")} alt="" className="h-24 w-24" draggable={false} />
        </motion.button>
        <div className="font-latin text-4xl font-semibold text-white tabular-nums">{d(beats)} <span className="font-body text-base font-normal opacity-80">{t("beats")}</span></div>
        <button type="button" onClick={() => setAuto((a) => !a)}
          className="cursor-pointer rounded-full bg-black/25 px-5 py-2 font-semibold text-white ring-1 ring-white/30 hover:bg-black/40">
          {auto ? `■ ${t("stop")}` : `▶ ${t("autoTaal")}`}
        </button>
      </div>
    </>
  );
}

/* ---------- What kind of guest ---------- */
function GuestType() {
  const { t, p } = useI18n();
  const [idx, setIdx] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const spin = () => {
    setSpinning(true);
    let n = 0;
    const iv = setInterval(() => {
      setIdx(Math.floor(Math.random() * GUEST_TYPES.length));
      if (++n > 14) {
        clearInterval(iv); setSpinning(false);
        const r = document.getElementById("guest-res")?.getBoundingClientRect();
        if (r) burst(r.left + r.width / 2, r.top + r.height / 2, 60);
      }
    }, 75);
  };
  return (
    <>
      <h3 className="font-display lang-en-italic text-3xl font-bold text-ink">{t("guestTitle")}</h3>
      <div id="guest-res" className="mt-4 grid min-h-24 flex-1 place-items-center rounded-2xl bg-white/60 p-4 text-center ring-1 ring-ink/10">
        <AnimatePresence mode="popLayout">
          <motion.p key={`${idx}-${spinning}`} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }}
            transition={{ duration: spinning ? 0.06 : 0.35 }}
            className={`font-display text-xl font-semibold ${spinning ? "text-ink/50 blur-[1px]" : "text-maroon"}`}>
            {idx === null ? "?" : p(GUEST_TYPES[idx])}
          </motion.p>
        </AnimatePresence>
      </div>
      <motion.button type="button" onClick={spin} disabled={spinning} whileTap={{ scale: 0.95 }}
        className="mt-4 cursor-pointer self-start rounded-full bg-ink px-6 py-2.5 font-semibold text-fg disabled:opacity-60">
        🎰 {idx === null ? t("guestBtn") : t("guestAgain")}
      </motion.button>
    </>
  );
}

/* ---------- Modak for Bappa ---------- */
const MILESTONES = [11, 21, 51, 108];
function Modak() {
  const { t, d } = useI18n();
  const [n, setN] = useState(0);
  const [msg, setMsg] = useState(false);
  const feed = (e: MouseEvent) => {
    modakRain(e.clientX, e.clientY);
    setN((v) => {
      const nv = v + 1;
      if (MILESTONES.includes(nv)) { setMsg(true); shower(1400); setTimeout(() => setMsg(false), 2600); }
      return nv;
    });
  };
  return (
    <>
      <h3 className="font-display lang-en-italic text-3xl font-bold text-ink">{t("modakTitle")}</h3>
      <p className="mt-1 text-ink-2">{t("modakDesc")}</p>
      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-3">
        <motion.button type="button" onClick={feed} whileTap={{ scale: 0.9 }} animate={msg ? { rotate: [0, -8, 8, 0] } : {}}
          className="cursor-pointer rounded-full bg-white p-3 shadow-lg ring-4 ring-marigold/40" aria-label={t("modakTitle")}>
          <img src={art("ganesh")} alt="" className="h-24 w-24" />
        </motion.button>
        <div className="text-center">
          <span className="font-latin text-3xl font-semibold text-maroon tabular-nums">{d(n)}</span> <span className="text-ink-2">{t("modakCount")}</span>
        </div>
        <AnimatePresence>{msg && <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }} className="text-center font-semibold text-maroon">{t("modakPleased")}</motion.p>}</AnimatePresence>
      </div>
    </>
  );
}

/* ---------- Kundli Match-o-Meter (always 36/36) ---------- */
function Kundli() {
  const { t, p, d } = useI18n();
  const [phase, setPhase] = useState<"idle" | "spin" | "done">("idle");
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const run = () => {
    setPhase("spin"); setStep(0); setScore(0);
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setStep(Math.min(KUNDLI_STEPS.length - 1, Math.floor(i / 6)));
      setScore(Math.floor(Math.random() * 37));
      if (i >= KUNDLI_STEPS.length * 6) {
        clearInterval(iv); setScore(36); setPhase("done");
        const r = document.getElementById("kundli-gauge")?.getBoundingClientRect();
        if (r) burst(r.left + r.width / 2, r.top + r.height / 2, 120);
        shower(1500);
      }
    }, 110);
  };
  const angle = -90 + (score / 36) * 180;
  return (
    <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <h3 className="font-display lang-en-italic text-3xl font-bold text-accent">{t("kundliTitle")}</h3>
        <p className="mt-1 text-fg/80">{t("kundliDesc")}</p>
        <div className="mt-4 min-h-14">
          <AnimatePresence mode="wait">
            <motion.p key={phase + step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className={phase === "done" ? "font-display text-2xl font-bold text-accent" : "text-fg/90"}>
              {phase === "spin" ? p(KUNDLI_STEPS[step]) : phase === "done" ? t("kundliResult") : ""}
            </motion.p>
          </AnimatePresence>
        </div>
        <motion.button type="button" onClick={run} disabled={phase === "spin"} whileTap={{ scale: 0.95 }}
          className="btn-gold mt-2 cursor-pointer rounded-full px-6 py-2.5 font-bold disabled:opacity-60">🔮 {t("kundliBtn")}</motion.button>
      </div>
      <div id="kundli-gauge" className="relative mx-auto w-64">
        <svg viewBox="0 0 200 120" className="w-full" aria-hidden>
          <defs><linearGradient id="kg" x1="0" x2="1"><stop offset="0" stopColor="#e0457b" /><stop offset=".5" stopColor="#f29d38" /><stop offset="1" stopColor="#7fbf9f" /></linearGradient></defs>
          <path d="M20 105 A80 80 0 0 1 180 105" stroke="rgba(255,255,255,.12)" strokeWidth="16" fill="none" strokeLinecap="round" />
          <path d="M20 105 A80 80 0 0 1 180 105" stroke="url(#kg)" strokeWidth="16" fill="none" strokeLinecap="round"
            strokeDasharray="252" strokeDashoffset={252 - (score / 36) * 252} style={{ transition: "stroke-dashoffset .1s" }} />
          <g transform={`rotate(${angle} 100 105)`} style={{ transition: "transform .12s" }}>
            <path d="M100 105 L100 38" stroke="#fffaf0" strokeWidth="4" strokeLinecap="round" />
          </g>
          <circle cx="100" cy="105" r="8" fill="#f3d488" />
        </svg>
        <div className="-mt-2 text-center"><span className="font-latin text-4xl font-semibold text-accent tabular-nums">{d(score)}</span><span className="text-fg/70"> / {d(36)} {t("gunas")}</span></div>
      </div>
    </div>
  );
}

export function FunCorner() {
  const { t } = useI18n();
  return (
    <section id="fun" className="gutter mx-auto max-w-6xl py-24">
      <SectionHead kicker={t("funKicker")} title={t("funTitle")} />
      <motion.p initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
        className="mx-auto mt-6 flex w-fit max-w-full items-center gap-3 rounded-full bg-fg/[.06] px-5 py-2.5 text-sm text-fg/90 ring-1 ring-gold/40">
        <Mojari className="h-5 w-10 shrink-0" />{t("shoeHint")}
      </motion.p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <Tile dark className="md:col-span-2 md:row-span-2" tint="linear-gradient(150deg,var(--color-emerald-2),var(--color-emerald) 55%,color-mix(in srgb,var(--color-emerald) 70%,black))"><Shield /></Tile>
        <Tile dark className="md:row-span-2" tint="linear-gradient(160deg,#e0457b,#a3123f)"><Dhol /></Tile>
        <Tile className="md:col-span-2" tint="linear-gradient(140deg,#f3d488,#f29d38)"><GuestType /></Tile>
        <Tile tint="linear-gradient(160deg,#fffaf0,#f7e3c0)"><Modak /></Tile>
        <Tile dark className="md:col-span-2" tint="radial-gradient(120% 140% at 100% 0%,#3b1a5c,#1a1033 60%,#0b0a1f)"><Kundli /></Tile>
        <Tile tint="linear-gradient(160deg,#fff4e6,#f7d9b8)"><Mehndi /></Tile>
        <Tile dark className="md:col-span-2" tint="radial-gradient(120% 140% at 0% 0%,#1f6f6a,#0d3b3a 60%,#062423)"><DareWheel /></Tile>
        <Tile tint="linear-gradient(160deg,#ffffff,#fde8e4)"><ScratchCard /></Tile>
        <Tile className="md:col-span-3" tint="linear-gradient(120deg,#fffaf0,#fde1e4 60%,#ffe7c2)"><Quiz /></Tile>
      </div>
    </section>
  );
}
