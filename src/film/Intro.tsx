import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { beep, clap, vibrate } from "../fx";
import { musicWanted, startMusic } from "../music";
import { Subtitles, reducedMotion } from "./ui";

const STRIPES = "repeating-linear-gradient(-45deg, #fff3dc 0 22px, #1a0a26 22px 44px)";

/** Clapboard opening, then a film-leader countdown, then an iris-out into the poster. */
export function Intro({ onDone }: { onDone: () => void }) {
  const { t, d, lang } = useI18n();
  const [phase, setPhase] = useState<"board" | "clap" | "leader" | "iris">("board");
  const [n, setN] = useState(3);
  const chalk = lang === "en" ? "font-sign" : "font-display";

  const action = () => {
    if (phase !== "board") return;
    setPhase("clap");
    try { clap(); } catch { /* audio blocked */ }
    vibrate(30);
    if (musicWanted()) startMusic();
    setTimeout(() => setPhase(reducedMotion() ? "iris" : "leader"), 650);
  };
  useEffect(() => {
    if (phase === "iris") { const id = setTimeout(onDone, 900); return () => clearTimeout(id); }
    if (phase !== "leader") return;
    let k = 3; setN(3);
    try { beep(); } catch { /* audio blocked */ }
    const iv = setInterval(() => {
      k--;
      if (k <= 0) { clearInterval(iv); try { beep(1300, 0.35); } catch { /* */ } setPhase("iris"); }
      else { setN(k); try { beep(); } catch { /* */ } }
    }, 650);
    return () => clearInterval(iv);
  }, [phase, onDone]);

  return (
    <motion.div role="dialog" aria-label="Shubh Vivah" className="fixed inset-0 z-[80] grid place-items-center overflow-hidden bg-night"
      initial={{ clipPath: "circle(150% at 50% 50%)" }} animate={{ clipPath: phase === "iris" ? "circle(0% at 50% 50%)" : "circle(150% at 50% 50%)" }}
      transition={{ duration: 0.85, ease: [0.7, 0, 0.3, 1] }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgb(255_210_63/.22),transparent_70%)]" />
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0" />

      <AnimatePresence mode="wait">
        {phase === "board" || phase === "clap" ? (
          <motion.div key="board" exit={{ scale: 0.7, opacity: 0 }} transition={{ duration: 0.3 }}
            className="gutter relative z-10 flex w-full max-w-xl flex-col items-center">
            <motion.div animate={phase === "clap" ? { x: [0, -8, 8, -4, 0], y: [0, 4, 0] } : { y: [0, -6, 0] }}
              transition={phase === "clap" ? { duration: 0.35 } : { duration: 3, repeat: Infinity }}
              className="w-full max-w-[520px]">
              {/* clapper arm */}
              <motion.div className="relative z-10 h-12 origin-bottom-left rounded-t-lg border-[3px] border-ink sm:h-14"
                style={{ background: STRIPES }} initial={{ rotate: -26 }} animate={{ rotate: phase === "clap" ? 0 : -26 }}
                transition={phase === "clap" ? { type: "spring", stiffness: 900, damping: 18 } : { duration: 0.4 }} />
              <div className="h-10 border-x-[3px] border-b-[3px] border-ink sm:h-12" style={{ background: STRIPES }} />
              {/* slate */}
              <div className="rounded-b-xl border-x-[3px] border-b-[3px] border-ink bg-[#151515] p-4 text-paper sm:p-6">
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="col-span-2 border-b-2 border-paper/30 pb-2">
                    <p className="text-xs tracking-widest text-paper/60">{t("clapProd")}</p>
                    <p className={`${chalk} text-3xl leading-tight text-yellow sm:text-4xl`}>{t("shubh")}</p>
                  </div>
                  <div className="border-r-2 border-paper/30 pr-2"><p className="text-xs tracking-widest text-paper/60">{t("clapScene")}</p><p className={`${chalk} text-2xl`}>{d(1)}</p></div>
                  <div><p className="text-xs tracking-widest text-paper/60">{t("clapTake")}</p><p className={`${chalk} text-2xl`}>{d(1)}</p></div>
                  <div className="border-r-2 border-paper/30 pr-2"><p className="text-xs tracking-widest text-paper/60">{t("clapDirector")}</p><p className="text-lg font-bold">{t("clapDirectorVal")}</p></div>
                  <div><p className="text-xs tracking-widest text-paper/60">{t("clapCamera")}</p><p className="text-lg leading-tight font-bold">{t("clapCameraVal")}</p></div>
                  <div className="col-span-2 border-t-2 border-paper/30 pt-2"><p className="text-xs tracking-widest text-paper/60">{t("clapDate")}</p><p className={`${chalk} text-2xl text-pink`}>{d("24·01·2027")}</p></div>
                </div>
              </div>
            </motion.div>
            <p className="mt-6 text-center text-sm font-semibold text-paper/80">{t("introPick")}</p>
            <div className="mt-3"><Subtitles id="intro" dark /></div>
            <motion.button type="button" onClick={action} whileHover={{ scale: 1.06, rotate: -2 }} whileTap={{ scale: 0.92 }}
              animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.6, repeat: Infinity }}
              className="btn btn-yellow font-sign mt-6 !px-10 !py-4 !text-2xl">🎬 {t("action")}</motion.button>
            <button type="button" onClick={() => setPhase("iris")} className="mt-4 cursor-pointer text-sm text-paper/60 underline">{t("skipIntro")}</button>
          </motion.div>
        ) : phase === "leader" ? (
          <motion.div key="leader" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flicker relative z-10 grid place-items-center">
            <div className="relative grid h-[min(70vw,420px)] w-[min(70vw,420px)] place-items-center rounded-full border-[6px] border-paper/80">
              <div className="absolute inset-[12%] rounded-full border-4 border-paper/60" />
              <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-paper/50" />
              <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-paper/50" />
              <motion.div key={n} className="leader-sweep absolute inset-0 rounded-full" initial={{ rotate: 0 }} animate={{ rotate: 360 }} transition={{ duration: 0.65, ease: "linear" }} />
              <motion.span key={`n${n}`} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-display relative text-[min(32vw,200px)] leading-none text-paper">{d(n)}</motion.span>
            </div>
            <div aria-hidden className="scratches pointer-events-none fixed inset-0" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
