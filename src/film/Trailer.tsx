import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { useI18n } from "../i18n";
import { chime, dhishoom, dhol, fireworks } from "../fx";
import { Heading, art, photo } from "./ui";

type Scene = { dur: number; node: ReactNode; sound?: () => void };
const safe = (f: () => void) => { try { f(); } catch { /* audio blocked */ } };
const later = (ms: number, f: () => void) => setTimeout(() => safe(f), ms);

function NameScene({ pos, line, name, color, big }: { pos: string; line: string; name: string; color: string; big: string }) {
  return (
    <div className="absolute inset-0">
      <motion.img src={photo("couple-portrait")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" style={{ objectPosition: pos }}
        initial={{ scale: 1.3 }} animate={{ scale: 1.05 }} transition={{ duration: 2.7, ease: "easeOut" }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/70" />
      <div className="relative grid h-full content-center justify-items-center gap-2 p-4">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-display text-[clamp(1.1rem,3.6vw,2.4rem)] text-paper">{line}</motion.p>
        <motion.p initial={{ scale: 3.5, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: -3 }}
          transition={{ delay: 0.7, type: "spring", stiffness: 380, damping: 13 }}
          className={`${big} ${color} text-[clamp(2.8rem,11vw,7.5rem)] leading-none drop-shadow-[0_6px_0_rgba(0,0,0,.6)]`}>{name}</motion.p>
      </div>
    </div>
  );
}

/** A click-to-play trailer behind red velvet curtains. */
export function Trailer() {
  const { t, d, lang } = useI18n();
  const [state, setState] = useState<"idle" | "playing" | "done">("idle");
  const [i, setI] = useState(0);
  const big = lang === "en" ? "font-shade" : "font-display";
  const month = { gu: "જાન્યુઆરી ૨૦૨૭", hi: "जनवरी २०२७", en: "JANUARY 2027" }[lang];

  const scenes: Scene[] = [
    { dur: 2200, sound: () => safe(() => dhol("low")), node: (
      <motion.p initial={{ scale: 1.25, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.8 }}
        className="font-display px-6 text-[clamp(1.6rem,5vw,3.4rem)] text-paper">{t("tr1")}</motion.p>) },
    { dur: 2600, sound: () => { safe(() => dhol("low")); later(300, () => dhol("high")); later(600, () => dhol("high")); later(900, () => dhol("low")); }, node: (
      <div className="grid justify-items-center gap-4 px-6">
        <motion.img src={art("garba")} alt="" className="h-28 brightness-0 invert sm:h-40" animate={{ y: [0, -14, 0], rotate: [-5, 5, -5] }} transition={{ duration: 0.6, repeat: Infinity }} />
        <motion.p initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display max-w-[85%] text-[clamp(1.1rem,3.6vw,2.4rem)] text-yellow">{t("tr2")}</motion.p>
      </div>) },
    { dur: 2700, sound: () => later(700, dhishoom), node: <NameScene pos="38% 22%" line={t("tr3")} name={t("groom")} color="text-teal" big={big} /> },
    { dur: 2700, sound: () => later(700, dhishoom), node: <NameScene pos="66% 32%" line={t("tr4")} name={t("bride")} color="text-pink" big={big} /> },
    { dur: 2900, sound: () => [0, 600, 1200].forEach((ms) => later(ms, () => dhol("low"))), node: (
      <div className="grid gap-2 px-6">
        {[t("tr5a"), t("tr5b"), t("tr5c")].map((s, k) => (
          <motion.p key={k} initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: k * 0.6, type: "spring", stiffness: 300, damping: 14 }}
            className={`font-display text-[clamp(1.5rem,5vw,3.6rem)] ${["text-paper", "text-yellow", "text-pink"][k]}`}>{s}</motion.p>
        ))}
      </div>) },
    { dur: 2300, node: (
      <div className="grid justify-items-center gap-3">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-display text-[clamp(1.4rem,4vw,2.8rem)] text-paper">{t("tr6")}</motion.p>
        <motion.div initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ delay: 0.5, type: "spring" }}
          className="overflow-hidden rounded-xl border-4 border-ink bg-cream text-center text-ink shadow-[6px_6px_0_var(--color-pink)]">
          <p className="bg-pink px-6 py-1 text-sm font-bold text-white">{month}</p>
          <p className="font-display px-6 pb-2 text-6xl sm:text-7xl">{d(24)}</p>
        </motion.div>
      </div>) },
    { dur: 4300, sound: () => { safe(() => fireworks(2500)); safe(chime); }, node: (
      <div className="grid justify-items-center gap-3 px-4">
        <motion.p initial={{ scale: 3, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: -2 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}
          className={`${big} ${lang === "en" ? "text-pink" : "poster-3d text-yellow"} text-[clamp(2.6rem,9vw,6.5rem)] leading-none`}>{t("shubh")}</motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="font-bold text-paper">{t("groom")} ♥ {t("bride")} · {d("24·01·2027")}</motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="text-sm text-paper/75">{t("comingSoon")}</motion.p>
      </div>) },
  ];

  useEffect(() => {
    if (state !== "playing") return;
    scenes[i].sound?.();
    const id = setTimeout(() => { if (i + 1 < scenes.length) setI(i + 1); else setState("done"); }, scenes[i].dur);
    return () => clearTimeout(id);
  }, [state, i]); // eslint-disable-line react-hooks/exhaustive-deps

  const play = () => { setI(0); setState("playing"); };
  const current = state === "done" ? scenes[scenes.length - 1] : scenes[i];
  const total = scenes.reduce((a, s) => a + s.dur, 0) / 1000;

  return (
    <section id="trailer" className="relative overflow-hidden bg-purple py-24">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0" />
      <div className="gutter relative mx-auto max-w-5xl">
        <Heading kicker={t("trailerKicker")} title={t("trailerTitle")} light />
        <motion.div initial={{ y: 50, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="relative mx-auto mt-14 max-w-4xl">
          <div className="relative aspect-video overflow-hidden rounded-[14px] border-[5px] border-ink bg-black shadow-[12px_12px_0_var(--color-ink)]">
            <div className="flicker absolute inset-0 grid place-items-center text-center">
              <AnimatePresence mode="wait">
                {state !== "idle" && (
                  <motion.div key={state === "done" ? "end" : i} className="absolute inset-0 grid place-items-center"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                    {current.node}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {state === "playing" && (<><div className="absolute inset-x-0 top-0 z-10 h-[8%] bg-black" /><div className="absolute inset-x-0 bottom-0 z-10 h-[8%] bg-black" /></>)}
            <div aria-hidden className="scratches pointer-events-none absolute inset-0 z-10" />
            <motion.div className="curtain left-0" animate={{ x: state === "idle" ? "0%" : "-100%" }} transition={{ duration: 1.2, ease: [0.6, 0, 0.3, 1] }} />
            <motion.div className="curtain right-0" animate={{ x: state === "idle" ? "0%" : "100%" }} transition={{ duration: 1.2, ease: [0.6, 0, 0.3, 1] }} />
            {state === "idle" && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3">
                <motion.button type="button" onClick={play} aria-label={t("play")} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                  animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                  className="grid h-20 w-20 cursor-pointer place-items-center rounded-full border-4 border-ink bg-yellow pl-1 text-4xl shadow-[6px_6px_0_var(--color-ink)] sm:h-24 sm:w-24">▶</motion.button>
                <p className="font-display text-lg text-yellow drop-shadow-[2px_2px_0_var(--color-ink)]">{t("play")} · {d(`0:${Math.round(total)}`)}</p>
              </div>
            )}
            {state === "playing" && <button type="button" onClick={() => setState("done")} className="btn btn-paper btn-sm absolute top-3 right-3 z-30">{t("skip")} ⏭</button>}
            {state === "done" && <button type="button" onClick={play} className="btn btn-yellow btn-sm absolute bottom-4 left-1/2 z-30 -translate-x-1/2">↺ {t("replay")}</button>}
          </div>
          <div aria-hidden className="valance" style={{ top: "-14px" }} />
        </motion.div>
      </div>
    </section>
  );
}
