import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DAYS, EVENTS, MAPS_URL, evStart, fmtTime, gcalUrl } from "../content";
import { useI18n } from "../i18n";
import { burst, dhol } from "../fx";
import { EventIcon, Horse, art } from "./Icons";
import { HiddenShoe, Magnetic } from "./Extras";

export function SectionHead({ kicker, title, dark = true }: { kicker: string; title: string; dark?: boolean }) {
  return (
    <div className="text-center">
      <motion.p initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className={`kicker ${dark ? "text-marigold" : "text-maroon"}`}>{kicker}</motion.p>
      <h2 aria-label={title}
        className={`font-display lang-en-italic mt-2 flex flex-wrap justify-center gap-x-[0.28em] text-[clamp(2.4rem,7vw,4.6rem)] leading-[1.1] font-bold ${dark ? "text-ivory" : "text-ink"}`}>
        {title.split(" ").map((w, i) => (
          <span key={i} aria-hidden className="inline-block overflow-hidden pb-1">
            <motion.span className="inline-block" initial={{ y: "105%", rotate: 6 }} whileInView={{ y: 0, rotate: 0 }} viewport={{ once: true }}
              transition={{ delay: 0.08 * i, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>{w}</motion.span>
          </span>
        ))}
      </h2>
    </div>
  );
}

export function Events() {
  const { t, p, lang } = useI18n();
  const now = Date.now();
  const [day, setDay] = useState<1 | 2>(now > evStart(EVENTS[4]).getTime() ? 2 : 1);
  const next = EVENTS.find((e) => evStart(e).getTime() + e.dur * 60000 > now);
  const list = EVENTS.filter((e) => e.day === day);

  return (
    <section id="events" className="gutter relative mx-auto max-w-5xl py-24">
      <HiddenShoe n={2} className="top-16 right-4 -rotate-12 sm:right-10" />
      <SectionHead kicker={t("eventsKicker")} title={t("eventsTitle")} />
      <div className="mt-8 flex justify-center">
        <div className="relative flex rounded-full bg-white/5 p-1.5 ring-1 ring-gold/40" role="tablist">
          {([1, 2] as const).map((n) => (
            <button key={n} role="tab" aria-selected={day === n} type="button" onClick={() => setDay(n)}
              className={`relative cursor-pointer rounded-full px-6 py-2.5 font-semibold transition-colors ${day === n ? "text-white" : "text-ivory/70 hover:text-ivory"}`}>
              {day === n && <motion.span layoutId="daypill" className="absolute inset-0 -z-10 rounded-full bg-maroon shadow-lg" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative">{p(DAYS[n].tab)}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-gold-hi/90">{p(DAYS[day].full)}</p>

      {/* Sticky stacking cards */}
      <div className="mt-10 grid gap-6" key={day}>
        {list.map((e, i) => {
          const title = p(e.t);
          const st = evStart(e);
          return (
            <motion.article key={title}
              initial={{ opacity: 0, y: 50, rotate: i % 2 ? 2 : -2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, margin: "-60px" }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
              style={{ top: `calc(96px + ${i * 18}px)`, ["--c" as string]: e.color }}
              className="paper sticky grid gap-4 overflow-hidden rounded-[1.75rem] p-6 shadow-[0_-10px_40px_-12px_rgba(0,0,0,.5)] sm:grid-cols-[180px_1fr] sm:p-8">
              <div className="absolute inset-y-0 left-0 w-2" style={{ background: e.color }} />
              <div className="flex items-center gap-4 sm:flex-col sm:items-start">
                <div className="grid h-16 w-16 place-items-center rounded-2xl" style={{ background: `color-mix(in srgb, ${e.color} 14%, white)`, boxShadow: `inset 0 0 0 1.5px color-mix(in srgb, ${e.color} 50%, white)` }}>
                  <EventIcon k={e.icon} color={e.color} />
                </div>
                <div className="font-latin text-2xl leading-tight font-semibold tabular-nums" style={{ color: e.color }}>
                  {fmtTime(e.h, e.m, lang)}
                </div>
              </div>
              <div className="min-w-0">
                {e === next && <span className="mb-2 inline-block rounded-full bg-maroon px-3 py-0.5 text-xs font-semibold text-white">{t("next")}</span>}
                <h3 className="font-display lang-en-italic text-3xl font-bold sm:text-4xl" style={{ color: `color-mix(in srgb, ${e.color} 75%, black)` }}>{title}</h3>
                <p className="mt-2 text-ink-2">{p(e.x)}</p>
                {e.more && (
                  <details className="mt-3 rounded-xl bg-black/[.04] px-4 py-2">
                    <summary className="cursor-pointer font-semibold">{t("family")}</summary>
                    <ul className="mt-2 grid gap-1 text-sm">{e.more.map((r) => <li key={r[2]}>{p(r)}</li>)}</ul>
                  </details>
                )}
                <a target="_blank" rel="noopener" href={gcalUrl(`${title} · ${t("groom")} & ${t("bride")}`, st, e.dur, e.loc, p(e.x))}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-1.5 text-sm font-semibold transition hover:border-ink hover:bg-ink hover:text-ivory">
                  + {t("addCal")}
                </a>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

export function Venue() {
  const { t } = useI18n();
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [max, setMax] = useState(300);
  const [arrived, setArrived] = useState(false);
  const progress = useTransform(x, (v) => `${Math.min(100, (v / max) * 100)}%`);
  useEffect(() => {
    const f = () => track.current && setMax(track.current.clientWidth - 64);
    f(); addEventListener("resize", f); return () => removeEventListener("resize", f);
  }, []);
  const end = () => {
    if (x.get() > max * 0.92) {
      animate(x, max, { type: "spring" });
      if (!arrived) {
        setArrived(true);
        const r = track.current!.getBoundingClientRect();
        burst(r.right - 30, r.top, 90);
        try { [0, 180, 360, 450, 540].forEach((ms, i) => setTimeout(() => dhol(i % 2 ? "high" : "low"), ms)); } catch { /* audio blocked */ }
      }
    } else { animate(x, 0, { type: "spring", stiffness: 200, damping: 20 }); }
  };
  return (
    <section id="venue" className="gutter mx-auto max-w-5xl py-24">
      <SectionHead kicker={t("venueKicker")} title={t("venueName")} />
      <p className="mt-3 text-center text-lg text-ivory/80">{t("venueAddr")}</p>
      <div className="mt-6 flex justify-center">
        <Magnetic><a href={MAPS_URL} target="_blank" rel="noopener" className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold shadow-lg">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
          {t("openMaps")}
        </a></Magnetic>
      </div>

      {/* Drag the Jaan horse */}
      <div className="mt-14 rounded-[2rem] border border-gold/40 bg-white/[.04] p-6 sm:p-8">
        <div className="mb-3 flex justify-between text-sm font-semibold text-gold-hi">
          <span>{t("jaanFrom")}</span><span>{t("jaanTo")}</span>
        </div>
        <div ref={track} className="relative h-16 rounded-full bg-night/60 ring-1 ring-gold/30">
          <div className="absolute inset-y-[30px] right-6 left-6 border-t-2 border-dashed border-gold/40" />
          <motion.div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-marigold/30 to-rani/40" style={{ width: progress }} />
          <img src={art("garba")} alt="" className="absolute top-1.5 right-3 h-13 opacity-60 invert" />
          <motion.button type="button" aria-label="Drag the horse" drag="x" dragConstraints={{ left: 0, right: max }} dragElastic={0.05} dragMomentum={false}
            style={{ x }} onDragEnd={end} whileTap={{ scale: 1.15 }} animate={arrived ? { y: [0, -8, 0] } : { rotate: [0, -6, 0, 6, 0] }}
            transition={{ duration: arrived ? 0.5 : 1.2, repeat: Infinity }}
            className="absolute top-0 left-0 grid h-16 w-16 cursor-grab place-items-center rounded-full bg-ivory text-maroon shadow-xl active:cursor-grabbing">
            <Horse className="h-11 w-11" color="#8a1538" />
          </motion.button>
        </div>
        <p className="mt-4 text-center text-ivory/80">{arrived ? <b className="text-gold-hi">{t("horseDone")}</b> : t("jaanNote")}</p>
      </div>
    </section>
  );
}
