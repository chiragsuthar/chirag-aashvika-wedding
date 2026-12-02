import { motion, useScroll, useSpring, useTransform, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { LANGS } from "../content";
import { useI18n } from "../i18n";
import { shower } from "../fx";
import { Horse, art } from "./Icons";
import { musicWanted, startMusic } from "../music";
import { Magnetic } from "./Extras";

export function LangSwitch({ id, light = false }: { id: string; light?: boolean }) {
  const { lang, setLang } = useI18n();
  return (
    <div role="group" aria-label="Language"
      className={`relative flex rounded-full p-1 ${light ? "bg-emerald on-dark" : "bg-fg/[.06] ring-1 ring-gold/50 backdrop-blur"}`}>
      {LANGS.map((l) => (
        <button key={l.code} type="button" lang={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
          className={`relative z-10 cursor-pointer rounded-full px-3 py-1 text-sm transition-colors ${lang === l.code ? "font-semibold text-[#3a2706]" : "text-fg/80 hover:text-accent"}`}
          style={{ fontFamily: l.code === "gu" ? "Hind Vadodara" : l.code === "hi" ? "Hind" : "Manrope" }}>
          {lang === l.code && (
            <motion.span layoutId={`pill-${id}`} className="btn-gold absolute inset-0 -z-10 rounded-full"
              transition={{ type: "spring", stiffness: 420, damping: 32 }} />
          )}
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function Gate({ onOpen }: { onOpen: () => void }) {
  const { t } = useI18n();
  const [opening, setOpening] = useState(false);
  const open = () => {
    setOpening(true);
    shower(2600);
    if (musicWanted()) startMusic();
    setTimeout(onOpen, 1500);
  };
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-hidden [perspective:1600px]" role="dialog" aria-label="Invitation cover">
      {(["l", "r"] as const).map((side) => (
        <motion.div key={side}
          className={`diamond-band absolute top-0 bottom-0 w-[50.5%] ${side === "l" ? "left-0 origin-left" : "right-0 origin-right"}`}
          animate={opening ? { rotateY: side === "l" ? -105 : 105 } : { rotateY: 0 }}
          transition={{ duration: 1.5, ease: [0.7, 0, 0.2, 1] }}>
          <div className="paper absolute inset-4 grid place-items-center">
            <img src={art("vines")} alt="" className={`absolute top-0 w-[70%] max-w-72 opacity-70 ${side === "l" ? "left-2" : "right-2 -scale-x-100"}`} />
          </div>
        </motion.div>
      ))}
      <AnimatePresence>
        {!opening && (
          <motion.div className="relative z-10 mx-4 grid max-w-lg justify-items-center rounded-[50%] px-8 py-10 text-center text-ink"
            style={{ background: "radial-gradient(closest-side, rgb(255 253 247 / .97) 70%, transparent)" }}
            initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.6 }}>
            <motion.img src={art("ganesh")} alt="" className="w-28" animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity }} />
            <p className="mt-1 text-sm text-ink-2">{t("mantra")}</p>
            <h1 className="font-display lang-en-italic mt-3 text-5xl leading-tight font-bold text-maroon sm:text-6xl">
              {t("groom")} <span className="font-script px-1 text-gold not-italic">&amp;</span> {t("bride")}
            </h1>
            <p className="mt-1 mb-5">{t("gateSub")}</p>
            <LangSwitch id="gate" light />
            <Magnetic strength={0.4}><motion.button type="button" onClick={open} whileHover={{ scale: 1.06, rotate: -2 }} whileTap={{ scale: 0.94 }}
              className="font-display mt-7 grid h-36 w-36 cursor-pointer place-items-center rounded-full p-4 text-lg leading-tight font-semibold text-white shadow-[0_14px_40px_-10px_rgba(138,21,56,.7),inset_0_0_0_4px_rgba(255,255,255,.15),inset_0_0_0_8px_rgba(212,162,76,.6)]"
              style={{ background: "radial-gradient(circle at 35% 30%, #b2325a, #8a1538 60%, #560f25)" }}
              animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2.4, repeat: Infinity }}>
              {t("gateOpen")}
            </motion.button></Magnetic>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const NAV = [["story", "navStory"], ["invite", "navInvite"], ["events", "navEvents"], ["fun", "navFun"], ["booth", "navBooth"], ["venue", "navVenue"], ["rsvp", "navRsvp"]] as const;

export function Header() {
  const { t } = useI18n();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const horseX = useTransform(scaleX, (v) => `calc(${Math.min(1, Math.max(0, v)) * 100}% - 14px)`);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(scrollY > 40);
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300 ${solid ? "bg-night/80 backdrop-blur-xl" : ""}`}>
      <div className="gutter mx-auto flex max-w-6xl items-center gap-4 py-3">
        <a href="#top" className="flex items-center gap-2 font-latin text-lg font-semibold text-accent">
          <img src={art("mono")} alt="" className="h-9 w-9 rounded-full bg-cream p-0.5" />
          <span className="hidden sm:inline">C <i>&amp;</i> A</span>
        </a>
        <nav aria-label="Sections" className="ml-auto hidden gap-1 md:flex">
          {NAV.map(([id, k]) => (
            <a key={id} href={`#${id}`} className="rounded-full px-3 py-1.5 text-sm text-fg/75 transition hover:bg-fg/10 hover:text-accent">{t(k)}</a>
          ))}
        </nav>
        <div className="ml-auto md:ml-2"><LangSwitch id="head" /></div>
      </div>
      <div className="relative">
        <motion.div className="btn-gold h-[3px] origin-left" style={{ scaleX }} />
        {/* the baraat horse rides along as you scroll */}
        <motion.div aria-hidden className="pointer-events-none absolute top-[2px] text-accent" style={{ left: horseX }}>
          <motion.div animate={{ y: [0, -3, 0], rotate: [-4, 4, -4] }} transition={{ duration: 0.5, repeat: Infinity }}>
            <Horse className="h-7 w-7 drop-shadow" />
          </motion.div>
        </motion.div>
      </div>
    </header>
  );
}

export function Cursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    setFine(mq.matches);
    const m = (e: PointerEvent) => setPos({ x: e.clientX, y: e.clientY });
    addEventListener("pointermove", m);
    return () => removeEventListener("pointermove", m);
  }, []);
  if (!fine) return null;
  return (
    <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[85] text-xl"
      animate={{ x: pos.x + 10, y: pos.y + 12, rotate: pos.x / 3 }}
      transition={{ type: "spring", stiffness: 260, damping: 22, mass: 0.6 }}>🌼</motion.div>
  );
}
