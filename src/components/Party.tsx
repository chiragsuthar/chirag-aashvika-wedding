import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type PointerEvent as RPointerEvent } from "react";
import { DARES, PHONE_WA, PRIZES, QUIZ, QUIZ_RESULT } from "../content";
import { useI18n } from "../i18n";
import { burst, chime, fireworks, pop, shower, vibrate } from "../fx";
import { isMusicOn, startMusic, stopMusic, subscribeMusic } from "../music";
import { Lanterns } from "./Magic";
import { SectionHead } from "./Plan";

/* ================= Scratch & Win ================= */
export function ScratchCard() {
  const { t, p, lang } = useI18n();
  const cv = useRef<HTMLCanvasElement>(null);
  const [round, setRound] = useState(0);
  const [prize, setPrize] = useState(() => Math.floor(Math.random() * PRIZES.length));
  const [done, setDone] = useState(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);

  useEffect(() => {
    const c = cv.current; if (!c) return;
    const r = c.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = "source-over";
    const gr = g.createLinearGradient(0, 0, r.width, r.height);
    gr.addColorStop(0, "#8a5a12"); gr.addColorStop(0.3, "#d9a646"); gr.addColorStop(0.5, "#f6d98c"); gr.addColorStop(0.7, "#c99439"); gr.addColorStop(1, "#8a5a12");
    g.fillStyle = gr; g.fillRect(0, 0, r.width, r.height);
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.4})`; g.fillRect(Math.random() * r.width, Math.random() * r.height, 2, 2); }
    g.fillStyle = "#5a3a08"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `700 22px ${getComputedStyle(document.body).fontFamily}`;
    g.fillText(t("scratchHere"), r.width / 2, r.height / 2);
    setDone(false); moves.current = 0;
  }, [round, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const checkCleared = () => {
    const c = cv.current!; const g = c.getContext("2d")!;
    const { data } = g.getImageData(0, 0, c.width, c.height);
    let clear = 0, total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) { total++; if (data[i] < 40) clear++; }
    if (clear / total > 0.5) {
      setDone(true);
      const r = c.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 90);
      try { chime(); } catch { /* audio blocked */ }
    }
  };
  const down = (e: RPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    last.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    move(e);
  };
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!last.current || done) return;
    const c = e.currentTarget, r = c.getBoundingClientRect(), g = c.getContext("2d")!;
    const pt = { x: e.clientX - r.left, y: e.clientY - r.top };
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 44;
    g.beginPath(); g.moveTo(last.current.x, last.current.y); g.lineTo(pt.x + 0.1, pt.y); g.stroke();
    last.current = pt;
    if (++moves.current % 10 === 0) checkCleared();
  };
  const up = () => { last.current = null; if (!done) checkCleared(); };
  const again = () => {
    setPrize((cur) => { let n = Math.floor(Math.random() * PRIZES.length); if (n === cur) n = (n + 1) % PRIZES.length; return n; });
    setRound((r) => r + 1);
  };

  return (
    <>
      <h3 className="font-display lang-en-italic text-3xl text-ink">{t("scratchTitle")}</h3>
      <p className="mt-1 text-sm text-ink-2">{t("scratchDesc")}</p>
      <div className="relative mt-4 h-44 overflow-hidden rounded-2xl shadow-inner ring-1 ring-gold/40">
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_30%,#fff,#fde1e4)] p-4 text-center">
          <div>
            <motion.div animate={done ? { rotate: [0, -12, 12, 0], scale: [1, 1.3, 1] } : {}} className="text-4xl">🎁</motion.div>
            <p className="font-display mt-1 text-lg leading-snug text-maroon">{p(PRIZES[prize])}</p>
          </div>
        </div>
        <motion.canvas ref={cv} animate={{ opacity: done ? 0 : 1 }} transition={{ duration: 0.6 }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          className={`absolute inset-0 h-full w-full touch-none ${done ? "pointer-events-none" : "cursor-grab"}`} aria-label={t("scratchHere")} />
      </div>
      <AnimatePresence>
        {done && (
          <motion.button type="button" onClick={again} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mt-3 cursor-pointer self-start rounded-full bg-maroon px-5 py-2 text-sm font-bold text-white">🔄 {t("scratchAgain")}</motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

/* ================= Garba Dare Wheel ================= */
const SLICE = ["#a3123f", "#e0457b", "#f29d38", "#d4a24c", "#12805f", "#6f42c1", "#e86a1c", "#0e7a8a"];
const pt = (deg: number, r: number) => [100 + r * Math.sin((deg * Math.PI) / 180), 100 - r * Math.cos((deg * Math.PI) / 180)];

export function DareWheel() {
  const { t, p } = useI18n();
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [res, setRes] = useState<number | null>(null);
  const rotRef = useRef(0);
  const spin = (e: MouseEvent) => {
    if (spinning) return;
    const k = Math.floor(Math.random() * DARES.length), cur = rotRef.current;
    const delta = (((-k * 45 - cur) % 360) + 360) % 360;
    const target = cur + 360 * 5 + delta + (Math.random() * 24 - 12);
    rotRef.current = target; setRot(target); setSpinning(true); setRes(null);
    const { clientX, clientY } = e;
    let ticks = 0;
    const tick = setInterval(() => { try { pop(); } catch { /* audio blocked */ } if (++ticks > 14) clearInterval(tick); }, 230);
    setTimeout(() => { setSpinning(false); setRes(k); burst(clientX, clientY, 70); vibrate(30); }, 4100);
  };
  return (
    <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <h3 className="font-display lang-en-italic text-3xl text-accent">{t("wheelTitle")}</h3>
        <p className="mt-1 text-fg/85">{t("wheelDesc")}</p>
        <div className="mt-4 min-h-16">
          <AnimatePresence mode="wait">
            {res !== null && (
              <motion.p key={res} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
                className="font-display text-2xl leading-snug text-accent">{DARES[res].e} {p(DARES[res].t)}</motion.p>
            )}
          </AnimatePresence>
        </div>
        <motion.button type="button" onClick={spin} disabled={spinning} whileTap={{ scale: 0.95 }}
          className="btn-gold mt-2 cursor-pointer rounded-full px-7 py-3 text-lg font-bold shadow disabled:opacity-60">🎡 {t("wheelSpin")}</motion.button>
      </div>
      <div className="relative mx-auto w-64 sm:w-72">
        <svg viewBox="0 0 40 30" className="absolute -top-3 left-1/2 z-10 w-9 -translate-x-1/2 drop-shadow-lg" aria-hidden>
          <path d="M20 30 L4 2 H36 Z" fill="#fff3c4" stroke="#7a1033" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <motion.div animate={{ rotate: rot }} transition={{ duration: 4, ease: [0.12, 0.8, 0.2, 1] }}>
          <svg viewBox="0 0 200 200" className="w-full drop-shadow-[0_14px_24px_rgba(0,0,0,.45)]" aria-hidden>
            {DARES.map((dare, i) => {
              const [x1, y1] = pt(i * 45 - 22.5, 94), [x2, y2] = pt(i * 45 + 22.5, 94), [ex, ey] = pt(i * 45, 64);
              return (
                <g key={i}>
                  <path d={`M100 100 L${x1} ${y1} A94 94 0 0 1 ${x2} ${y2} Z`} fill={SLICE[i]} stroke="#fff3c4" strokeWidth="1.2" />
                  <text x={ex} y={ey} fontSize="22" textAnchor="middle" dominantBaseline="central" transform={`rotate(${i * 45} ${ex} ${ey})`}>{dare.e}</text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="95" fill="none" stroke="#d4a24c" strokeWidth="5" />
            {Array.from({ length: 24 }, (_, i) => { const [bx, by] = pt(i * 15, 95); return <circle key={i} cx={bx} cy={by} r="2.2" fill={i % 2 ? "#fff3c4" : "#ffd166"} />; })}
            <circle cx="100" cy="100" r="17" fill="#7a1033" stroke="#d4a24c" strokeWidth="4" />
            <text x="100" y="101" fontSize="14" textAnchor="middle" dominantBaseline="central" fill="#f3d488">✦</text>
          </svg>
        </motion.div>
      </div>
    </div>
  );
}

/* ================= Shaadi Quiz ================= */
function shuffle<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

export function Quiz() {
  const { t, p, d } = useI18n();
  const [phase, setPhase] = useState<"start" | "play" | "end">("start");
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [orders, setOrders] = useState<number[][]>([]);
  const begin = () => { setOrders(QUIZ.map((q) => shuffle(q.a.map((_, i) => i)))); setQi(0); setScore(0); setPicked(null); setPhase("play"); };
  const choose = (opt: number, e: MouseEvent) => {
    if (picked !== null) return;
    setPicked(opt);
    if (opt === 0) { setScore((s) => s + 1); burst(e.clientX, e.clientY, 40); try { chime(); } catch { /* */ } }
    else { vibrate(60); }
  };
  const next = () => {
    if (qi + 1 >= QUIZ.length) { setPhase("end"); if (score >= 5) shower(2000); return; }
    setQi((i) => i + 1); setPicked(null);
  };
  const result = score <= 2 ? 0 : score <= 4 ? 1 : 2;
  const q = QUIZ[qi];
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="font-display lang-en-italic text-3xl text-ink">🧠 {t("quizTitle")}</h3>
        {phase === "play" && <span className="rounded-full bg-maroon px-3 py-1 text-sm font-bold text-white">{t("quizOf")} {d(qi + 1)}/{d(QUIZ.length)} · ⭐ {d(score)}</span>}
      </div>
      <p className="mt-1 text-ink-2">{t("quizDesc")}</p>
      <div className="mt-4">
        <AnimatePresence mode="wait">
          {phase === "start" && (
            <motion.button key="s" type="button" onClick={begin} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} whileTap={{ scale: 0.95 }}
              className="cursor-pointer rounded-full bg-maroon px-6 py-3 font-bold text-white shadow">▶ {t("quizStart")}</motion.button>
          )}
          {phase === "play" && orders.length > 0 && (
            <motion.div key={qi} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} className="grid gap-3">
              <p className="font-display text-xl text-maroon">{p(q.q)}</p>
              <div className="grid gap-2 md:grid-cols-3">
                {orders[qi].map((opt) => {
                  const state = picked === null ? "" : opt === 0 ? "right" : opt === picked ? "wrong" : "dim";
                  return (
                    <motion.button key={opt} type="button" onClick={(e) => choose(opt, e)} disabled={picked !== null}
                      animate={state === "wrong" ? { x: [0, -8, 8, -5, 0] } : state === "right" ? { scale: [1, 1.05, 1] } : {}}
                      className={`cursor-pointer rounded-2xl border-2 px-4 py-3 text-left font-semibold transition ${
                        state === "right" ? "border-[#12805f] bg-[#12805f] text-white" : state === "wrong" ? "border-rani bg-rani/15 text-ink" : state === "dim" ? "border-ink/10 text-ink/40" : "border-ink/15 bg-white text-ink hover:border-maroon"}`}>
                      {p(q.a[opt])}
                    </motion.button>
                  );
                })}
              </div>
              {picked !== null && (
                <div className="flex flex-wrap items-center gap-3">
                  <p className={`font-semibold ${picked === 0 ? "text-[#12805f]" : "text-maroon"}`}>{picked === 0 ? `✅ ${t("quizRight")}` : `❌ ${t("quizWrong")} ${p(q.a[0])}`}</p>
                  <button type="button" onClick={next} className="cursor-pointer rounded-full bg-ink px-5 py-2 font-bold text-ivory">{t("quizNext")} →</button>
                </div>
              )}
            </motion.div>
          )}
          {phase === "end" && (
            <motion.div key="e" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid justify-items-start gap-3">
              <p className="font-latin text-5xl font-semibold text-maroon tabular-nums">{d(score)}/{d(QUIZ.length)}</p>
              <p className="font-display text-xl text-ink">{p(QUIZ_RESULT[result])}</p>
              <button type="button" onClick={begin} className="cursor-pointer rounded-full bg-maroon px-5 py-2 font-bold text-white">🔄 {t("quizAgain")}</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ================= Night of lights: wish lanterns + diyas ================= */
function Diya({ lit, onClick, i }: { lit: boolean; onClick: (e: MouseEvent) => void; i: number }) {
  return (
    <motion.button type="button" onClick={onClick} aria-pressed={lit} aria-label={`Diya ${i + 1}`} whileHover={{ y: -4 }} whileTap={{ scale: 0.9 }}
      className="relative h-24 w-14 cursor-pointer sm:w-16">
      <AnimatePresence>
        {lit && (
          <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} className="absolute bottom-8 left-1/2 -translate-x-1/2">
            <div className="absolute -inset-8 rounded-full bg-[radial-gradient(closest-side,rgba(255,190,80,.55),transparent)]" />
            <motion.svg viewBox="0 0 20 34" className="relative h-10 w-6 origin-bottom" animate={{ scaleY: [1, 1.15, 0.92, 1.05, 1], rotate: [0, 3, -2, 1, 0] }}
              transition={{ duration: 0.9 + (i % 3) * 0.2, repeat: Infinity }}>
              <path d="M10 1 C18 14 18 24 10 33 C2 24 2 14 10 1 Z" fill="#f6a73a" />
              <path d="M10 12 C14 19 14 25 10 31 C6 25 6 19 10 12 Z" fill="#fff1b8" />
            </motion.svg>
          </motion.div>
        )}
      </AnimatePresence>
      <svg viewBox="0 0 64 30" className="absolute bottom-0 left-0 w-full" aria-hidden>
        <path d="M2 8 Q32 40 62 8 Q50 14 32 14 Q14 14 2 8 Z" fill={lit ? "#c2410c" : "#7a3a1c"} />
        <path d="M2 8 Q32 18 62 8" fill="none" stroke="#f3d488" strokeWidth="2" />
        {[16, 26, 38, 48].map((x) => <circle key={x} cx={x} cy={18} r="1.6" fill="#f3d488" />)}
      </svg>
    </motion.button>
  );
}

export function NightLights() {
  const { t } = useI18n();
  const [wish, setWish] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [flying, setFlying] = useState<{ id: number; text: string; x: number }[]>([]);
  const id = useRef(0);
  const [lit, setLit] = useState<boolean[]>(() => Array(9).fill(false));
  const all = lit.every(Boolean);
  const stars = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ l: (i * 37.7) % 100, tp: (i * 53.3) % 100, s: 1 + (i % 3), dl: (i % 7) * 0.6 })), []);

  const release = () => {
    const text = wish.trim(); if (!text) return;
    const n = ++id.current;
    setFlying((f) => [...f, { id: n, text, x: 12 + Math.random() * 64 }]);
    setSent(text); setWish("");
    try { chime(); } catch { /* audio blocked */ }
    setTimeout(() => setFlying((f) => f.filter((w) => w.id !== n)), 11000);
  };
  const light = (i: number, e: MouseEvent) => {
    if (lit[i]) return;
    const nextLit = lit.map((v, k) => (k === i ? true : v));
    setLit(nextLit);
    burst(e.clientX, e.clientY, 18);
    try { pop(); } catch { /* audio blocked */ }
    if (nextLit.every(Boolean)) { fireworks(4000); try { chime(); } catch { /* */ } }
  };
  const waText = `${t("wishPrefix")} ${sent ?? ""}`;

  return (
    <section id="lights" className="on-dark relative overflow-hidden py-28"
      style={{ background: "radial-gradient(120% 80% at 50% 0%, #2b1555 0%, #140b33 45%, #070a1f 100%)" }}>
      {stars.map((s, i) => (
        <span key={i} className="twinkle absolute rounded-full bg-white" style={{ left: `${s.l}%`, top: `${s.tp}%`, width: s.s, height: s.s, animationDelay: `${s.dl}s` }} />
      ))}
      <Lanterns count={10} />
      {/* released wish lanterns */}
      <AnimatePresence>
        {flying.map((w) => (
          <motion.div key={w.id} className="pointer-events-none absolute bottom-40 z-10 flex w-44 flex-col items-center" style={{ left: `${w.x}%` }}
            initial={{ y: 0, opacity: 0, scale: 0.6 }} animate={{ y: -760, opacity: [0, 1, 1, 0], scale: [0.6, 1, 0.9, 0.7], x: [0, 24, -18, 12] }}
            transition={{ duration: 10, ease: "easeOut" }}>
            <div className="h-16 w-12 rounded-t-[45%] rounded-b-[30%]"
              style={{ background: "radial-gradient(circle at 50% 70%, #fff4c4, #f6a73a 55%, #c2410c)", boxShadow: "0 0 30px 10px rgba(246,167,58,.5)" }} />
            <p className="mt-2 line-clamp-3 rounded-xl bg-black/40 px-2 py-1 text-center text-xs text-white backdrop-blur">{w.text}</p>
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="gutter relative z-20 mx-auto max-w-3xl text-center">
        <SectionHead kicker={t("lightsKicker")} title={t("lightsTitle")} />
        <form className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-3" onSubmit={(e) => { e.preventDefault(); release(); }}>
          <input id="wish" value={wish} maxLength={90} onChange={(e) => setWish(e.target.value)} placeholder={t("wishPh")}
            className="min-w-0 flex-1 basis-64 rounded-full bg-white/10 px-5 py-3 text-white ring-1 ring-white/25 outline-none placeholder:text-white/50 focus:ring-gold" />
          <motion.button type="submit" whileTap={{ scale: 0.95 }} className="btn-gold cursor-pointer rounded-full px-6 py-3 font-bold shadow-lg">{t("wishBtn")}</motion.button>
        </form>
        <p className="mt-3 text-sm text-white/60">{t("wishNote")}</p>
        {sent && (
          <a href={`https://wa.me/${PHONE_WA}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener"
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-5 py-2 text-sm font-bold text-white">💬 {t("wishSend")}</a>
        )}

        <div className="mt-16">
          <p className="font-display lang-en-italic text-3xl text-accent">🪔 {t("diyaTitle")}</p>
          <p className="mt-1 text-white/75">{all ? t("diyaDone") : t("diyaHint")}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-1 sm:gap-3">
            {lit.map((v, i) => <Diya key={i} i={i} lit={v} onClick={(e) => light(i, e)} />)}
          </div>
          {all && (
            <button type="button" onClick={() => setLit(Array(9).fill(false))} className="mt-6 cursor-pointer rounded-full px-5 py-2 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/10">
              🔄 {t("diyaReset")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ================= Love reactions (hero) ================= */
const EMOJIS = ["😍", "🥳", "💃", "🙏", "🔥"];
export function Reactions() {
  const { t } = useI18n();
  const [items, setItems] = useState<{ id: number; e: string; left: number; dx: number }[]>([]);
  const id = useRef(0);
  const send = (e: string, ev: MouseEvent<HTMLButtonElement>) => {
    const b = ev.currentTarget, n = ++id.current;
    setItems((s) => [...s.slice(-30), { id: n, e, left: b.offsetLeft + b.offsetWidth / 2, dx: (Math.random() - 0.5) * 80 }]);
    setTimeout(() => setItems((s) => s.filter((i) => i.id !== n)), 1700);
    vibrate(8);
  };
  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      <p className="text-sm text-fg/60">{t("sendLove")}</p>
      <div className="relative flex gap-1 rounded-full bg-fg/[.05] p-1.5 ring-1 ring-gold/30">
        {EMOJIS.map((e) => (
          <motion.button key={e} type="button" onClick={(ev) => send(e, ev)} whileHover={{ y: -4, scale: 1.18 }} whileTap={{ scale: 1.45 }}
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-full text-2xl" aria-label={e}>{e}</motion.button>
        ))}
        <AnimatePresence>
          {items.map((i) => (
            <motion.span key={i.id} className="pointer-events-none absolute top-0 text-3xl" style={{ left: i.left - 16 }}
              initial={{ y: 0, opacity: 1, scale: 0.6 }} animate={{ y: -240, x: i.dx, opacity: 0, scale: 1.7, rotate: i.dx / 3 }}
              transition={{ duration: 1.6, ease: "easeOut" }}>{i.e}</motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ================= Music toggle ================= */
export function MusicToggle() {
  const { t } = useI18n();
  const on = useSyncExternalStore(subscribeMusic, isMusicOn);
  return (
    <motion.button type="button" onClick={() => (on ? stopMusic() : startMusic())} aria-pressed={on} aria-label={on ? t("musicOn") : t("musicOff")} title={on ? t("musicOn") : t("musicOff")}
      whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }}
      className="grid h-13 w-13 cursor-pointer place-items-center rounded-full bg-maroon text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,.6)] ring-2 ring-gold/60">
      {on ? (
        <span className="flex h-5 items-end gap-[3px]" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <motion.span key={i} className="w-[3px] rounded-full bg-gold-hi" animate={{ height: ["30%", "100%", "45%", "80%", "30%"] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
          ))}
        </span>
      ) : <span className="text-xl" aria-hidden>🎵</span>}
    </motion.button>
  );
}
