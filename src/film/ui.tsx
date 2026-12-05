import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LANGS, toDigits, type Lang } from "../data";
import { useI18n } from "../i18n";

export const photo = (n: string) => `${import.meta.env.BASE_URL}photos/${n}.webp`;
export const art = (n: string) => `${import.meta.env.BASE_URL}art/${n}.webp`;
export const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Kicker on a tilted ribbon, then a big title whose words punch in one by one. */
export function Heading({ kicker, title, light = false, className = "" }: { kicker: string; title: string; light?: boolean; className?: string }) {
  return (
    <div className={`text-center ${className}`}>
      <motion.span initial={{ rotate: -12, scale: 0 }} whileInView={{ rotate: -2, scale: 1 }} viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }} className="ribbon">{kicker}</motion.span>
      <h2 aria-label={title}
        className={`font-display poster-3d-sm mt-5 flex flex-wrap justify-center gap-x-[0.3em] text-[clamp(2.3rem,7.2vw,5rem)] leading-[1.08] ${light ? "text-yellow" : "text-pink"}`}>
        {title.split(" ").map((w, i) => (
          <motion.span key={`${w}-${i}`} aria-hidden className="inline-block" initial={{ y: 60, rotate: i % 2 ? 9 : -9, opacity: 0 }}
            whileInView={{ y: 0, rotate: 0, opacity: 1 }} viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 300, damping: 15, delay: i * 0.07 }}>{w}</motion.span>
        ))}
      </h2>
    </div>
  );
}

/** Chasing marquee light bulbs around the parent (parent must be relative). */
export function Bulbs() {
  return (<><div aria-hidden className="bulbs" /><div aria-hidden className="bulbs alt" /></>);
}

/** Subtitle (language) picker. */
export function Subtitles({ id, dark = false }: { id: string; dark?: boolean }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t("subtitles")}
      className={`flex items-center gap-0.5 rounded-full border-[3px] border-ink p-1 shadow-[3px_3px_0_var(--color-ink)] ${dark ? "bg-night" : "bg-cream"}`}>
      <span aria-hidden className={`rounded-md border-2 px-1 text-[10px] leading-4 font-black ${dark ? "border-paper text-paper" : "border-ink text-ink"}`}>CC</span>
      {LANGS.map((l) => (
        <button key={l.code} type="button" lang={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
          className={`relative isolate cursor-pointer rounded-full px-2.5 py-1 text-sm font-bold ${lang === l.code ? "text-ink" : dark ? "text-paper/80" : "text-ink/70"}`}
          style={{ fontFamily: l.code === "gu" ? "Mukta Vaani" : l.code === "hi" ? "Mukta" : "Outfit" }}>
          {lang === l.code && <motion.span layoutId={`cc-${id}`} className="absolute inset-0 -z-10 rounded-full border-2 border-ink bg-yellow" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
          {l.label}
        </button>
      ))}
    </div>
  );
}

const DIGIT = /[0-9૦-૯०-९]/;
/** Split-flap departure-board digits that scramble, then settle, when scrolled into view. */
export function Flap({ text, className = "" }: { text: string; className?: string }) {
  const { lang } = useI18n();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const chars = Array.from(text);
  const [shown, setShown] = useState(chars);
  useEffect(() => {
    setShown(Array.from(text));
    if (!inView || reducedMotion()) return;
    const digits = toDigits("0123456789", lang as Lang);
    const cs = Array.from(text), settled = cs.map(() => false);
    const iv = setInterval(() => setShown(cs.map((c, i) => (settled[i] || !DIGIT.test(c) ? c : digits[Math.floor(Math.random() * 10)]))), 55);
    const tos = cs.map((_, i) => setTimeout(() => { settled[i] = true; }, 380 + i * 130));
    const end = setTimeout(() => { clearInterval(iv); setShown(cs); }, 420 + cs.length * 130);
    return () => { clearInterval(iv); tos.forEach(clearTimeout); clearTimeout(end); };
  }, [inView, text, lang]);
  return (
    <span ref={ref} className={`inline-flex gap-[3px] ${className}`} aria-label={text}>
      {shown.map((c, i) => <span key={i} aria-hidden className="flap">{c}</span>)}
    </span>
  );
}

/** Small floating toast. */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const tm = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (m: string) => { setMsg(m); clearTimeout(tm.current); tm.current = setTimeout(() => setMsg(null), 2200); };
  const node = msg ? (
    <motion.div role="status" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      className="fixed bottom-[calc(90px+env(safe-area-inset-bottom))] left-1/2 z-[95] max-w-[90vw] -translate-x-1/2 rounded-full border-[3px] border-ink bg-yellow px-5 py-2.5 text-center font-bold text-ink shadow-[4px_4px_0_var(--color-ink)]">
      {msg}
    </motion.div>
  ) : null;
  return { show, node };
}

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

export function timeParts(h: number, m: number, l: Lang) {
  const h12 = h % 12 || 12;
  const clock = toDigits(`${h12}:${String(m).padStart(2, "0")}`, l);
  const period = l === "en" ? (h < 12 ? "AM" : "PM") : ({ gu: ["સવારે", "બપોરે", "સાંજે", "રાત્રે"], hi: ["सुबह", "दोपहर", "शाम", "रात"] }[l][h < 12 ? 0 : h < 16 ? 1 : h < 21 ? 2 : 3]);
  return { clock, period };
}
