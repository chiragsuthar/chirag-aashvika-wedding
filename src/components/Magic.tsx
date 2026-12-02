import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { TIPS } from "../content";
import { burst, dhol, shower } from "../fx";
import { art } from "./Icons";

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Mandala: rings of petals drawn in gold ---------- */
export function Mandala({ className = "", spin = 80 }: { className?: string; spin?: number }) {
  const rings = useMemo(() => [
    { n: 12, r: 38, len: 20, w: 9 },
    { n: 16, r: 62, len: 22, w: 10 },
    { n: 24, r: 86, len: 18, w: 7 },
    { n: 32, r: 106, len: 12, w: 5 },
  ], []);
  return (
    <motion.svg viewBox="-125 -125 250 250" className={className} aria-hidden
      animate={reduced() ? undefined : { rotate: 360 }} transition={{ duration: spin, repeat: Infinity, ease: "linear" }}>
      <defs>
        <linearGradient id="mg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f6d98c" /><stop offset=".5" stopColor="#c99439" /><stop offset="1" stopColor="#f3d488" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#mg)" strokeWidth="1.1">
        <circle r="22" /><circle r="14" strokeDasharray="2 3" />
        {rings.map((ring, k) => (
          <g key={k}>
            {Array.from({ length: ring.n }, (_, i) => {
              const a = (360 / ring.n) * i + (k % 2 ? 180 / ring.n : 0);
              const y0 = -ring.r + ring.len / 2, y1 = -ring.r - ring.len / 2;
              return <path key={i} transform={`rotate(${a})`} d={`M0 ${y0} C ${ring.w} ${y0 - 4}, ${ring.w} ${y1 + 4}, 0 ${y1} C ${-ring.w} ${y1 + 4}, ${-ring.w} ${y0 - 4}, 0 ${y0} Z`} />;
            })}
            <circle r={ring.r + ring.len / 2 + 3} strokeOpacity=".5" />
          </g>
        ))}
        {Array.from({ length: 48 }, (_, i) => <circle key={i} transform={`rotate(${i * 7.5}) translate(0 -119)`} r="1.4" fill="#f3d488" stroke="none" />)}
      </g>
    </motion.svg>
  );
}

/* ---------- Sky lanterns rising in the background ---------- */
export function Lanterns({ count = 14 }: { count?: number }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: (i * 73) % 100, size: 14 + ((i * 37) % 18), delay: (i * 1.7) % 14, dur: 16 + ((i * 29) % 12), sway: (i % 2 ? 1 : -1) * (10 + (i % 4) * 8),
  })), [count]);
  if (reduced()) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((l, i) => (
        <motion.div key={i} className="absolute bottom-[-10%]"
          style={{ left: `${l.left}%`, width: l.size, height: l.size * 1.3 }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: "-120vh", x: [0, l.sway, 0, -l.sway, 0], opacity: [0, 1, 1, 0] }}
          transition={{ duration: l.dur, delay: l.delay, repeat: Infinity, ease: "linear" }}>
          <div className="h-full w-full rounded-t-[45%] rounded-b-[30%]"
            style={{ background: "radial-gradient(circle at 50% 70%, #fff4c4, #f6a73a 55%, #c2410c)", boxShadow: "0 0 18px 6px rgba(246,167,58,.45), 0 0 50px 12px rgba(246,167,58,.18)" }} />
        </motion.div>
      ))}
    </div>
  );
}

/* ---------- Marigold toran (garland) that sways ---------- */
export function Toran({ className = "" }: { className?: string }) {
  const W = 1000, drops = 9;
  const balls = Array.from({ length: 40 }, (_, i) => {
    const t = i / 39, x = t * W, y = 18 + Math.sin(t * Math.PI * drops) ** 2 * 26;
    return { x, y, c: i % 3 === 0 ? "#f5b942" : i % 3 === 1 ? "#f29d38" : "#e86a1c" };
  });
  const strands = Array.from({ length: drops }, (_, i) => (i + 0.5) * (W / drops));
  return (
    <svg viewBox={`0 0 ${W} 130`} preserveAspectRatio="none" className={`pointer-events-none w-full ${className}`} aria-hidden>
      {strands.map((x, i) => (
        <motion.g key={i} style={{ originX: `${x}px`, originY: "40px" }}
          animate={reduced() ? undefined : { rotate: [-4, 4, -4] }} transition={{ duration: 3 + (i % 3), repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}>
          {[0, 1, 2, 3].map((k) => <circle key={k} cx={x} cy={52 + k * 15} r={7 - k * 0.6} fill={k % 2 ? "#f5b942" : "#e86a1c"} />)}
          <path d={`M${x} 110 q -8 10 0 18 q 8 -8 0 -18`} fill="#3f8f6a" />
        </motion.g>
      ))}
      {balls.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="9" fill={b.c} stroke="#b4500f" strokeWidth=".8" />)}
      {balls.filter((_, i) => i % 4 === 2).map((b, i) => <path key={i} d={`M${b.x} ${b.y + 8} q -9 6 -14 -2 q 8 -4 14 2`} fill="#2f7a57" />)}
    </svg>
  );
}

/* ---------- Preloader ---------- */
export function Preloader({ onDone }: { onDone: () => void }) {
  const { t, d, p } = useI18n();
  const [tip] = useState(() => Math.floor(Math.random() * TIPS.length));
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = performance.now(), dur = reduced() ? 200 : 1700;
    let id = 0;
    const f = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setN(Math.round((1 - (1 - p) ** 3) * 100));
      if (p < 1) id = requestAnimationFrame(f); else setTimeout(onDone, 250);
    };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, [onDone]);
  return (
    <motion.div className="fixed inset-0 z-[88] grid place-items-center bg-night" exit={{ y: "-100%" }} transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }}>
      <div className="relative grid place-items-center">
        <Mandala className="h-72 w-72 opacity-90" spin={12} />
        <img src={art("ganesh")} alt="" className="absolute h-20 w-20 rounded-full bg-cream p-2" />
      </div>
      <div className="absolute bottom-[12vh] text-center">
        <div className="font-latin gold-text text-6xl font-semibold tabular-nums">{d(n)}</div>
        <p className="mt-2 text-sm text-fg/70">{t("loading")}</p>
        <p className="mx-auto mt-4 max-w-xs px-4 text-sm font-semibold text-accent">{p(TIPS[tip])}</p>
      </div>
    </motion.div>
  );
}

/* ---------- Scroll-driven mandap scene ---------- */
export function MandapScroll() {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const draw = useTransform(scrollYProgress, [0, 0.55], [0, 1]);
  const glow = useTransform(scrollYProgress, [0.45, 0.85], [0, 1]);
  const fire = useTransform(scrollYProgress, [0.55, 0.8], [0, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1.08]);
  const o1 = useTransform(scrollYProgress, [0.02, 0.12, 0.28, 0.36], [0, 1, 1, 0]);
  const o2 = useTransform(scrollYProgress, [0.36, 0.46, 0.6, 0.68], [0, 1, 1, 0]);
  const o3 = useTransform(scrollYProgress, [0.7, 0.8, 1], [0, 1, 1]);
  const y1 = useTransform(scrollYProgress, [0.02, 0.36], [40, -40]);
  const y2 = useTransform(scrollYProgress, [0.36, 0.68], [40, -40]);
  const y3 = useTransform(scrollYProgress, [0.7, 0.85], [40, 0]);
  const fired = useRef(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (v > 0.88 && !fired.current) { fired.current = true; shower(2000); }
    if (v < 0.5) fired.current = false;
  });
  const line = (k: "mandap1" | "mandap2" | "mandap3", o: typeof o1, y: typeof y1, cls = "") => (
    <motion.p style={{ opacity: o, y }} className={`font-display lang-en-italic absolute inset-x-0 text-center text-[clamp(2.6rem,9vw,6.5rem)] leading-none font-extrabold ${cls}`}>{t(k)}</motion.p>
  );
  const P = { pathLength: draw };
  return (
    <section ref={ref} className="relative h-[320vh]" aria-label={t("mandapKicker")}>
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden">
        <motion.div style={{ opacity: glow }} className="absolute inset-0" >
          <div className="absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 60%, rgba(246,167,58,.25), transparent 70%)" }} />
        </motion.div>
        <p className="kicker relative z-10 mb-4 text-marigold">{t("mandapKicker")}</p>
        <motion.svg style={{ scale }} viewBox="0 0 400 320" className="relative z-0 w-[min(92vw,640px)]" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g stroke="#f3d488" strokeWidth="2.2">
            {/* dome & arch */}
            <motion.path style={P} d="M60 120 Q200 -10 340 120" />
            <motion.path style={P} d="M80 120 Q200 20 320 120" />
            <motion.path style={P} d="M200 18 v-14 M192 8 h16" />
            <motion.path style={P} d="M40 120 H360 M48 132 H352" />
            {/* pillars */}
            {[70, 330].map((x) => (
              <g key={x}>
                <motion.path style={P} d={`M${x - 12} 132 V292 M${x + 12} 132 V292`} />
                <motion.path style={P} d={`M${x - 18} 292 H${x + 18} M${x - 16} 300 H${x + 16}`} />
                {[160, 200, 240].map((y) => <motion.path key={y} style={P} d={`M${x - 12} ${y} q12 8 24 0`} />)}
              </g>
            ))}
            {/* arch scallops */}
            <motion.path style={P} d="M82 132 q14 18 28 0 q14 18 28 0 q14 18 28 0 q14 18 28 0 q14 18 28 0 q14 18 28 0 q14 18 28 0 q14 18 28 0 q14 18 28 0" />
            {/* havan kund */}
            <motion.path style={P} d="M160 300 H240 L230 278 H170 Z M150 306 H250" />
          </g>
          {/* hanging garlands */}
          {[110, 150, 200, 250, 290].map((x, i) => (
            <motion.g key={x} style={{ opacity: glow }}>
              {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={x} cy={144 + k * 10 + (i % 2) * 6} r="4" fill={k % 2 ? "#f5b942" : "#e86a1c"} />)}
            </motion.g>
          ))}
          {/* sacred fire */}
          <motion.g style={{ opacity: fire, scale: fire, originX: "200px", originY: "278px" }}>
            <motion.path d="M200 228 C214 248 222 262 200 278 C178 262 186 248 200 228 Z" fill="#f6a73a"
              animate={reduced() ? undefined : { scaleY: [1, 1.12, 0.95, 1] }} transition={{ duration: 0.9, repeat: Infinity }} style={{ originX: "200px", originY: "278px" }} />
            <path d="M200 246 C208 258 210 266 200 276 C190 266 192 258 200 246 Z" fill="#fff1b8" />
            <circle cx="200" cy="260" r="40" fill="url(#fireglow)" />
          </motion.g>
          <defs><radialGradient id="fireglow"><stop offset="0" stopColor="rgba(255,190,80,.5)" /><stop offset="1" stopColor="rgba(255,190,80,0)" /></radialGradient></defs>
        </motion.svg>
        <div className="relative mt-6 h-[clamp(3rem,10vw,7rem)] w-full">
          {line("mandap1", o1, y1, "text-fg")}
          {line("mandap2", o2, y2, "gold-text")}
          {line("mandap3", o3, y3, "text-rani")}
        </div>
        <motion.p style={{ opacity: useTransform(scrollYProgress, [0, 0.1], [1, 0]) }} className="absolute bottom-8 text-sm text-fg/60">{t("mandapHint")} ↓</motion.p>
      </div>
    </section>
  );
}

/* ---------- Baraat mode: the whole page dances ---------- */
export function BaraatButton() {
  const { t } = useI18n();
  const [on, setOn] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("baraat", on);
    if (!on) return;
    const pattern = ["low", null, "high", "high", "low", "high", null, "high"] as const;
    let i = 0;
    const beat = setInterval(() => { const s = pattern[i++ % 8]; if (s) { try { dhol(s); } catch { /* audio blocked */ } } }, 140);
    const party = setInterval(() => burst(Math.random() * innerWidth, innerHeight * (0.2 + Math.random() * 0.5), 35), 900);
    shower(1800);
    return () => { clearInterval(beat); clearInterval(party); document.documentElement.classList.remove("baraat"); };
  }, [on]);
  return (
    <motion.button type="button" onClick={() => setOn((v) => !v)} aria-pressed={on}
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.5, type: "spring" }} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
      className={`fixed right-[max(16px,env(safe-area-inset-right))] bottom-[calc(16px+env(safe-area-inset-bottom))] z-[75] flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 font-bold shadow-[0_10px_30px_-8px_rgba(0,0,0,.6)] ${on ? "bg-rani text-white" : "btn-gold"}`}>
      <AnimatePresence mode="wait">
        <motion.span key={String(on)} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>{on ? "■" : "🥁"}</motion.span>
      </AnimatePresence>
      {on ? t("baraatOn") : t("baraat")}
    </motion.button>
  );
}
