import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { flushSync } from "react-dom";
import { THEMES } from "../content";
import { useI18n } from "../i18n";
import { burst, pop, shower, vibrate } from "../fx";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ================= Colour themes ================= */
export function initTheme() {
  let id = "gulab";
  try { const s = localStorage.getItem("ca-theme2"); if (s && THEMES.some((t) => t.id === s)) id = s; } catch { /* storage blocked */ }
  document.documentElement.dataset.theme = id;
  return id;
}
const THEME_COLOR: Record<string, string> = { gulab: "#fff6ee", panna: "#072620", rani: "#23061a", haldi: "#261102", neelam: "#050b22" };

export function ThemePicker() {
  const { t, p } = useI18n();
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState(() => document.documentElement.dataset.theme || "gulab");
  const apply = (id: string, x: number, y: number) => {
    const root = document.documentElement;
    const set = () => {
      root.dataset.theme = id;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[id]);
      flushSync(() => setCur(id));
    };
    try { localStorage.setItem("ca-theme2", id); } catch { /* ignore */ }
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (doc.startViewTransition && !reduced()) {
      root.style.setProperty("--vt-x", `${x}px`); root.style.setProperty("--vt-y", `${y}px`);
      root.classList.add("theme-vt");
      doc.startViewTransition(set).finished.finally(() => root.classList.remove("theme-vt"));
    } else set();
    burst(x, y, 40);
  };
  const current = THEMES.find((th) => th.id === cur)!;
  return (
    <div className="relative">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute bottom-16 left-0 w-56 rounded-3xl bg-night/90 p-3 shadow-2xl ring-1 ring-gold/40 backdrop-blur-xl" role="menu">
            <p className="px-2 pb-2 text-xs text-fg/60">{t("themeTitle")}</p>
            {THEMES.map((th, i) => (
              <motion.button key={th.id} type="button" role="menuitemradio" aria-checked={cur === th.id}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                onClick={(e) => { apply(th.id, e.clientX, e.clientY); setOpen(false); }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-2 py-2 text-left text-sm transition hover:bg-fg/10 ${cur === th.id ? "bg-fg/10 font-semibold text-accent" : "text-fg"}`}>
                <span className="h-7 w-7 shrink-0 rounded-full ring-2 ring-white/30" style={{ background: `conic-gradient(${th.swatch[0]} 0 60%, ${th.swatch[1]} 60% 100%)` }} />
                {p(th.name)}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t("themeTitle")}
        whileHover={{ rotate: 20, scale: 1.08 }} whileTap={{ scale: 0.9 }}
        className="grid h-13 w-13 cursor-pointer place-items-center rounded-full shadow-[0_10px_30px_-8px_rgba(0,0,0,.6)] ring-2 ring-gold/60"
        style={{ background: `conic-gradient(from 0deg, ${THEMES.map((th) => th.swatch[0]).join(",")}, ${THEMES[0].swatch[0]})` }}>
        <span className="grid h-8 w-8 place-items-center rounded-full text-lg" style={{ background: current.swatch[1] }}>🎨</span>
      </motion.button>
    </div>
  );
}

/* ================= Joota Chupai: hidden shoe hunt ================= */
const found = new Set<number>();
const listeners = new Set<() => void>();
let version = 0;
const subscribe = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };
const snapshot = () => version;
function markFound(n: number) { if (found.has(n)) return; found.add(n); version++; listeners.forEach((f) => f()); }
export function useShoes() { useSyncExternalStore(subscribe, snapshot); return found.size; }
export const TOTAL_SHOES = 3;

export function Mojari({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 32" className={className} aria-hidden>
      <path d="M4 22c0-6 6-9 14-10 6-1 10-6 14-6 5 0 6 4 10 7 5 3 14 3 18 6 3 2 1 7-4 7H10c-4 0-6-1-6-4Z" fill="#8a1538" stroke="#f3d488" strokeWidth="1.6" />
      <path d="M58 19c4-3 5-8 2-11" fill="none" stroke="#f3d488" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 16c4 3 12 3 18-1" fill="none" stroke="#f3d488" strokeWidth="1.2" strokeDasharray="2 2" />
      <circle cx="30" cy="12" r="1.6" fill="#f3d488" /><circle cx="36" cy="14" r="1.6" fill="#f3d488" />
    </svg>
  );
}

export function HiddenShoe({ n, className = "" }: { n: number; className?: string }) {
  useShoes();
  if (found.has(n)) return null;
  const take = (e: React.MouseEvent) => {
    try { pop(); } catch { /* audio blocked */ }
    vibrate(20);
    burst(e.clientX, e.clientY, 50);
    markFound(n);
  };
  return (
    <motion.button type="button" onClick={take} aria-label="Hidden mojari"
      className={`absolute z-20 cursor-pointer p-1 ${className}`}
      animate={reduced() ? undefined : { rotate: [0, -14, 12, -8, 0], y: [0, -3, 0] }}
      transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 3 + n }}
      whileHover={{ scale: 1.3 }}>
      <Mojari className="h-6 w-12 opacity-80 drop-shadow" />
    </motion.button>
  );
}

export function ShoeBadge() {
  const { t, d } = useI18n();
  const n = useShoes();
  const [msg, setMsg] = useState<string | null>(null);
  const tRef = useRef(t); tRef.current = t;
  useEffect(() => {
    if (n === 0) return;
    if (n === TOTAL_SHOES) { setMsg(tRef.current("shoeWin")); shower(3000); }
    else setMsg(tRef.current("shoeOne"));
    const tm = setTimeout(() => setMsg(null), n === TOTAL_SHOES ? 6500 : 2400);
    return () => clearTimeout(tm);
  }, [n]);
  return (
    <>
      <AnimatePresence>
        {n > 0 && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
            className="flex items-center gap-2 rounded-full bg-night/85 px-3 py-2 text-sm font-semibold text-accent shadow-xl ring-1 ring-gold/50 backdrop-blur">
            <Mojari className="h-4 w-8" /> {d(n)}/{d(TOTAL_SHOES)}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {msg && (
          <motion.div role="status" initial={{ y: 60, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 60, opacity: 0 }}
            className="fixed inset-x-4 bottom-[calc(90px+env(safe-area-inset-bottom))] z-[95] mx-auto flex max-w-md items-center gap-3 rounded-3xl bg-cream p-4 text-ink shadow-2xl">
            <Mojari className="h-8 w-16 shrink-0" />
            <p className="font-semibold">{msg}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ================= Magnetic wrapper ================= */
export function Magnetic({ children, strength = 0.35, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 14 }), sy = useSpring(y, { stiffness: 220, damping: 14 });
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduced()) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength);
  };
  return (
    <motion.div className={`inline-block ${className}`} style={{ x: sx, y: sy }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.div>
  );
}

/* ================= Mehndi studio ================= */
const HENNA = "#7a3412";
export function Mehndi() {
  const { t } = useI18n();
  const cv = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const autoId = useRef(0);
  const [wash, setWash] = useState(false);

  const ctx = () => {
    const c = cv.current!; const g = c.getContext("2d")!;
    const r = c.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = HENNA; g.fillStyle = HENNA;
    return { g, w: r.width, h: r.height };
  };
  const pt = (e: RPointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e: RPointerEvent<HTMLCanvasElement>) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = pt(e); };
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return;
    const { g } = ctx(), p = pt(e), l = last.current;
    const speed = Math.hypot(p.x - l.x, p.y - l.y);
    g.lineWidth = Math.max(1.6, 4.2 - speed * 0.08);
    g.beginPath(); g.moveTo(l.x, l.y); g.quadraticCurveTo(l.x, l.y, (l.x + p.x) / 2, (l.y + p.y) / 2); g.lineTo(p.x, p.y); g.stroke();
    last.current = p;
  };
  const up = () => { last.current = null; };

  const auto = () => {
    cancelAnimationFrame(autoId.current);
    const { w, h } = ctx();
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 8;
    const steps: ((g: CanvasRenderingContext2D) => void)[] = [];
    steps.push((g) => { g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, R * 0.12, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(cx, cy, R * 0.05, 0, Math.PI * 2); g.fill(); });
    const ring = (n: number, r0: number, len: number, wid: number) => {
      for (let i = 0; i < n; i++) steps.push((g) => {
        const a = (i / n) * Math.PI * 2;
        g.save(); g.translate(cx, cy); g.rotate(a); g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, -r0); g.bezierCurveTo(wid, -r0 - len * 0.3, wid, -r0 - len * 0.8, 0, -r0 - len);
        g.bezierCurveTo(-wid, -r0 - len * 0.8, -wid, -r0 - len * 0.3, 0, -r0); g.stroke();
        g.beginPath(); g.arc(0, -r0 - len * 0.5, 1.6, 0, Math.PI * 2); g.fill(); g.restore();
      });
    };
    ring(8, R * 0.14, R * 0.26, R * 0.09);
    steps.push((g) => { g.lineWidth = 1.6; g.setLineDash([3, 4]); g.beginPath(); g.arc(cx, cy, R * 0.46, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); });
    ring(16, R * 0.5, R * 0.3, R * 0.07);
    for (let i = 0; i < 32; i++) steps.push((g) => { const a = (i / 32) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88, 2.2, 0, Math.PI * 2); g.fill(); });
    let i = 0;
    const tick = () => { const { g } = ctx(); for (let k = 0; k < 2 && i < steps.length; k++) steps[i++](g); if (i < steps.length) autoId.current = requestAnimationFrame(tick); };
    tick();
  };
  const clear = () => {
    cancelAnimationFrame(autoId.current);
    setWash(true);
    setTimeout(() => { const { g, w, h } = ctx(); g.clearRect(0, 0, w, h); setWash(false); }, 450);
  };
  return (
    <>
      <h3 className="font-display lang-en-italic text-3xl text-ink">{t("mehndiTitle")}</h3>
      <p className="mt-1 text-sm text-ink-2">{t("mehndiDesc")}</p>
      <motion.div animate={{ opacity: wash ? 0 : 1, filter: wash ? "blur(6px)" : "blur(0px)" }} transition={{ duration: 0.4 }}
        className="relative mt-3 aspect-square w-full overflow-hidden rounded-[45%_45%_30%_30%] bg-[radial-gradient(circle_at_50%_40%,#ffe2c4,#f2c29b)] shadow-inner ring-4 ring-white/70">
        <canvas ref={cv} className="absolute inset-0 h-full w-full touch-none" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={t("mehndiTitle")} />
      </motion.div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={auto} className="cursor-pointer rounded-full bg-[#7a3412] px-4 py-2 text-sm font-semibold text-white">✨ {t("mehndiAuto")}</button>
        <button type="button" onClick={clear} className="cursor-pointer rounded-full border border-[#7a3412]/40 px-4 py-2 text-sm font-semibold text-[#7a3412]">💧 {t("mehndiClear")}</button>
      </div>
    </>
  );
}
