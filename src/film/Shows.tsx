import { motion } from "motion/react";
import { useState } from "react";
import { EVENTS, MAPS_URL, evStart, gcalUrl, type Ev } from "../data";
import { useI18n } from "../i18n";
import { Bulbs, Flap, Heading, art, timeParts } from "./ui";

const EMO: Record<string, string> = { gift: "🎁", haldi: "💛", food: "🍛", dhol: "🥁", diya: "🪔", horse: "🐎", hands: "💍" };

function ShowCard({ e, i, isNext }: { e: Ev; i: number; isNext: boolean }) {
  const { t, p, lang } = useI18n();
  const { clock, period } = timeParts(e.h, e.m, lang);
  const main = e.icon === "hands";
  const title = p(e.t);
  const cal = gcalUrl(`${title} · ${t("groom")} & ${t("bride")}`, evStart(e), e.dur, e.loc, p(e.x));
  const screen = e.icon === "horse" ? `${t("jaanFrom")} → ${t("jaanTo")}` : main ? t("venueName") : null;
  return (
    <motion.article initial={{ y: 40, opacity: 0, rotate: i % 2 ? 1.5 : -1.5 }} whileInView={{ y: 0, opacity: 1, rotate: 0 }} viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 120, damping: 16, delay: i * 0.05 }} whileHover={{ y: -5 }}
      className={`relative overflow-hidden rounded-[22px] border-[3px] border-ink bg-ink p-5 text-paper shadow-[8px_8px_0_var(--color-ink)] sm:p-6 ${main ? "md:col-span-2" : ""}`}
      style={{ borderLeft: `12px solid ${e.color}` }}>
      {main && <Bulbs />}
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-end gap-2">
          <Flap text={clock} className="text-[clamp(1.6rem,5vw,2.4rem)]" />
          <span className="pb-1 font-bold text-yellow">{period}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {main && <span className="rounded-full border-2 border-paper bg-pink px-3 py-0.5 text-xs font-extrabold text-white uppercase">⭐ {t("mainShow")}</span>}
          {isNext && <span className="rounded-full border-2 border-ink bg-yellow px-3 py-0.5 text-xs font-extrabold text-ink uppercase">{t("next")}</span>}
        </div>
      </div>
      <div className="relative mt-4 flex items-center gap-3">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-paper/40 bg-paper/10 text-3xl">
          {e.icon === "ganesh" ? <img src={art("ganesh")} alt="" className="h-10 w-10 brightness-0 invert" /> : EMO[e.icon]}
        </span>
        <h3 className="font-display text-[clamp(1.5rem,4vw,2.3rem)] leading-tight text-yellow">{title}</h3>
      </div>
      <p className="relative mt-2 text-paper/85">{p(e.x)}</p>
      {screen && <p className="relative mt-2 text-sm font-bold text-teal">🎦 {t("screen")}: {screen}</p>}
      {e.more && (
        <details className="relative mt-3 rounded-xl bg-paper/10 px-4 py-2">
          <summary className="cursor-pointer font-bold">{t("family")}</summary>
          <ul className="mt-2 grid gap-1 text-sm">{e.more.map((r) => <li key={r[2]}>{p(r)}</li>)}</ul>
        </details>
      )}
      <a href={cal} target="_blank" rel="noopener" className="btn btn-yellow btn-sm relative mt-4">🔔 {t("remind")}</a>
    </motion.article>
  );
}

export function Shows() {
  const { t } = useI18n();
  const now = Date.now();
  const [day, setDay] = useState<1 | 2>(now > evStart(EVENTS[4]).getTime() ? 2 : 1);
  const next = EVENTS.find((e) => evStart(e).getTime() + e.dur * 60000 > now);
  return (
    <section id="shows" className="relative overflow-hidden bg-teal py-24">
      <div aria-hidden className="rays-light pointer-events-none" />
      <div aria-hidden className="halftone pointer-events-none absolute inset-0 opacity-40" />
      <div className="gutter relative mx-auto max-w-6xl">
        <Heading kicker={t("showsKicker")} title={t("showsTitle")} light />
        <div className="mt-10 flex flex-wrap justify-center gap-4" role="tablist">
          {([1, 2] as const).map((n) => (
            <motion.button key={n} type="button" role="tab" aria-selected={day === n} onClick={() => setDay(n)} whileTap={{ scale: 0.95 }} whileHover={{ y: -3 }}
              className={`ticket font-display cursor-pointer border-[3px] border-ink px-8 py-3 text-lg ${day === n ? "bg-yellow text-ink" : "bg-cream text-ink/55"}`}>
              🎟️ {t(n === 1 ? "day1" : "day2")}
            </motion.button>
          ))}
        </div>
        <div key={day} className="mt-10 grid gap-6 md:grid-cols-2">
          {EVENTS.filter((e) => e.day === day).map((e, i) => <ShowCard key={e.t[2]} e={e} i={i} isNext={e === next} />)}
        </div>
      </div>
    </section>
  );
}

const MARCH = ["🐎", "🥁", "💃", "🕺", "🎺", "💃", "🕺", "🥁"];

export function Theatre() {
  const { t, p, lang } = useI18n();
  const hm = EVENTS[7];
  const { clock, period } = timeParts(hm.h, hm.m, lang);
  const cal = gcalUrl(`${p(hm.t)} · ${t("groom")} & ${t("bride")}`, evStart(hm), hm.dur, hm.loc, t("venueAddr"));
  return (
    <section id="theatre" className="relative py-24">
      <div className="gutter mx-auto max-w-5xl">
        <Heading kicker={t("theatreKicker")} title={t("venueName")} />
        <motion.div initial={{ y: 50, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="relative mx-auto mt-12 max-w-3xl">
          <div className="relative rounded-t-[44px] border-[4px] border-ink bg-pink px-6 pt-10 pb-8 text-center shadow-[10px_10px_0_var(--color-ink)]">
            <Bulbs />
            <p className="font-display relative text-lg text-yellow drop-shadow-[2px_2px_0_var(--color-ink)]">★ {t("nowShowing")} ★</p>
            <div className="relative mx-auto mt-4 inline-block -rotate-1 rounded-xl border-[3px] border-ink bg-cream px-6 py-4 shadow-[5px_5px_0_var(--color-ink)]">
              <p className={`${lang === "en" ? "font-shade text-pink" : "font-display poster-3d text-yellow"} text-[clamp(2rem,7vw,3.6rem)] leading-none`}>{t("shubh")}</p>
              <p className="mt-2 font-bold">{t("day2")} · {period} {clock}</p>
            </div>
          </div>
          <div className="relative rounded-b-[24px] border-x-[4px] border-b-[4px] border-ink bg-cream p-6 text-center shadow-[10px_10px_0_var(--color-ink)]">
            <p className="text-lg font-bold">📍 {t("venueAddr")}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a href={MAPS_URL} target="_blank" rel="noopener" className="btn btn-teal">🗺️ {t("openMaps")}</a>
              <a href={cal} target="_blank" rel="noopener" className="btn btn-yellow">🔔 {t("remind")}</a>
            </div>
          </div>
        </motion.div>
        <div className="relative mx-auto mt-12 max-w-3xl overflow-hidden rounded-2xl border-[3px] border-ink bg-ink py-4 shadow-[6px_6px_0_var(--color-ink)]">
          <div className="flex justify-between px-4 text-sm font-bold text-yellow"><span>🏠 {t("jaanFrom")}</span><span>{t("jaanTo")} 🎪</span></div>
          <div className="relative mt-2 h-14">
            <div className="absolute inset-x-0 top-1/2 border-t-[3px] border-dashed border-paper/40" />
            <div className="procession absolute top-1 text-4xl" aria-hidden>{MARCH.map((m, i) => <span key={i}>{m}</span>)}</div>
          </div>
        </div>
        <p className="mt-3 text-center font-semibold">{t("jaanLine")}</p>
      </div>
    </section>
  );
}
