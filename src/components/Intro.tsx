import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { COUNT_JOKES, MANTRAS, WEDDING_UTC } from "../content";
import { useI18n } from "../i18n";
import { burst, shower } from "../fx";
import { art } from "./Icons";
import { Lanterns, Mandala, Toran } from "./Magic";
import { HiddenShoe } from "./Extras";
import { HeroPhoto } from "./Photos";
import { Reactions } from "./Party";

function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  let s = Math.max(0, Math.floor((WEDDING_UTC - now) / 1000));
  const D = Math.floor(s / 86400); s %= 86400;
  const H = Math.floor(s / 3600); s %= 3600;
  const M = Math.floor(s / 60);
  return { done: WEDDING_UTC <= now, D, H, M, S: s % 60 };
}

function Flip({ value }: { value: string }) {
  return (
    <span className="relative inline-flex h-[1.1em] overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}>{value}</motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Hero() {
  const { t, p, d } = useI18n();
  const c = useCountdown();
  const [joke, setJoke] = useState(0);
  useEffect(() => { const i = setInterval(() => setJoke((j) => (j + 1) % COUNT_JOKES.length), 4200); return () => clearInterval(i); }, []);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yVine = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const yTitle = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const pad = (n: number) => d(String(n).padStart(2, "0"));
  const nameTap = (e: MouseEvent) => burst(e.clientX, e.clientY, 70);

  const cells = [[d(c.D), t("cDays")], [pad(c.H), t("cHours")], [pad(c.M), t("cMins")], [pad(c.S), t("cSecs")]];
  return (
    <section ref={ref} id="top" className="relative overflow-hidden pt-28 pb-20">
      <Lanterns />
      <Toran className="absolute top-14 left-0 h-20 opacity-95 sm:h-28" />
      <motion.img style={{ y: yVine }} src={art("vines")} alt="" className="pointer-events-none absolute top-0 left-0 w-56 opacity-25 dark-invert sm:w-80" />
      <motion.img style={{ y: yVine }} src={art("vines")} alt="" className="pointer-events-none absolute top-0 right-0 w-56 -scale-x-100 opacity-25 dark-invert sm:w-80" />

      <motion.div style={{ y: yTitle }} className="gutter relative mx-auto max-w-6xl pt-16 text-center">
        <div className="pointer-events-none absolute top-[-130px] left-1/2 w-[min(560px,130vw)] -translate-x-1/2 opacity-35">
          <Mandala className="w-full" />
        </div>
        <motion.button type="button" aria-label="Shri Ganesh" onClick={(e) => burst(e.clientX, e.clientY, 40)}
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="mx-auto block cursor-pointer rounded-full bg-cream p-3 shadow-[0_0_0_6px_rgba(212,162,76,.35),0_0_60px_rgba(243,212,136,.35)]">
          <img src={art("ganesh")} alt="" className="h-20 w-20" />
        </motion.button>
        <p className="mt-4 text-sm text-accent/80">{t("mantra")}</p>
        <motion.p initial={{ opacity: 0, letterSpacing: "0.6em" }} animate={{ opacity: 1, letterSpacing: "0.04em" }} transition={{ duration: 1.2, delay: 0.3 }}
          className="font-display lang-en-italic gold-text mt-2 text-3xl font-bold sm:text-4xl">{t("shubh")}</motion.p>

        <h1 className="font-display lang-en-italic mt-6 grid gap-1 leading-[0.95] font-extrabold">
          {(["groom", "bride"] as const).map((k, i) => (
            <span key={k} className="overflow-hidden py-2">
              <motion.button type="button" onClick={nameTap}
                initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.45 + i * 0.18, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
                whileHover={{ scale: 1.04, rotate: i ? 1.5 : -1.5 }}
                whileTap={{ scaleX: 1.25, scaleY: 0.8, transition: { type: "spring", stiffness: 600, damping: 8 } }}
                className={`block w-full cursor-pointer py-2 text-[clamp(3.4rem,14vw,10rem)] ${i ? "grad-bride" : "grad-groom"}`}>
                {t(k)}
              </motion.button>
              {i === 0 && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1, rotate: [0, -10, 0] }} transition={{ delay: 0.9, type: "spring" }}
                  className="font-script mx-auto -my-4 block text-[clamp(3rem,10vw,6.5rem)] leading-none font-normal text-gold">&amp;</motion.span>
              )}
            </span>
          ))}
        </h1>
        <p className="mt-3 text-sm text-fg/60">{t("tapNames")}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-lg text-fg/90">
          <span className="font-semibold text-accent">{t("heroDate")}</span>
          <span className="hidden h-1.5 w-1.5 rounded-full bg-gold sm:block" />
          <span>{t("heroPlace")}</span>
        </div>

        <HeroPhoto />

        {/* Countdown */}
        <div className="mx-auto mt-10 max-w-2xl rounded-[2rem] border border-gold/40 bg-fg/[.04] p-5 backdrop-blur-sm sm:p-7">
          {c.done ? (
            <p className="font-display text-2xl text-accent">{t("countDone")}</p>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {cells.map(([v, l]) => (
                  <div key={l} className="on-dark rounded-2xl bg-gradient-to-b from-emerald-2 to-emerald px-1 py-3 ring-1 ring-gold/40">
                    <div className="font-latin text-[clamp(1.8rem,7vw,3.2rem)] leading-none font-semibold text-accent"><Flip value={v} /></div>
                    <div className="mt-1 text-xs text-fg/70 sm:text-sm">{l}</div>
                  </div>
                ))}
              </div>
              <div className="relative mt-4 h-7 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p key={joke} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}
                    className="text-fg/80">{p(COUNT_JOKES[joke])}</motion.p>
                </AnimatePresence>
              </div>
            </>
          )}
        </div>

        <Reactions />

        <motion.a href="#invite" className="mt-10 inline-flex flex-col items-center gap-1 text-sm text-fg/60"
          animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          {t("scroll")}<span aria-hidden className="text-gold">↓</span>
        </motion.a>
      </motion.div>
    </section>
  );
}

export function Marquee() {
  const { p, t } = useI18n();
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { stiffness: 300, damping: 50 });
  const skew = useTransform(vel, [-2500, 0, 2500], [14, 0, -14]);
  const items = [t("shubh"), ...MANTRAS.map((m) => p(m)), "शुभ विवाह", "શુભ વિવાહ", "Shubh Vivah"];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden py-6">
    <div className="on-dark relative -mx-4 -rotate-2 overflow-hidden border-y border-gold/50 bg-emerald py-4 shadow-2xl" aria-hidden onClick={() => shower(1200)}>
      <motion.div style={{ skewX: skew }}><div className="marquee gap-10 whitespace-nowrap">
        {row.map((s, i) => (
          <span key={i} className="font-display flex items-center gap-10 text-2xl font-semibold text-accent sm:text-3xl">
            {s}<span className="text-marigold">✿</span>
          </span>
        ))}
      </div></motion.div>
    </div>
    </div>
  );
}

export function Letter() {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yL = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const rot = useTransform(scrollYProgress, [0, 1], [-4, 4]);
  const tx = useMotionValue(0), ty = useMotionValue(0);
  const rX = useSpring(ty, { stiffness: 120, damping: 14 }), rY = useSpring(tx, { stiffness: 120, damping: 14 });
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    tx.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    ty.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
  };
  return (
    <section ref={ref} id="invite" className="gutter relative mx-auto max-w-5xl py-24">
      <motion.div initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.8 }}
        onPointerMove={tilt} onPointerLeave={() => { tx.set(0); ty.set(0); }}
        style={{ rotate: rot, rotateX: rX, rotateY: rY, transformPerspective: 1200 }} className="diamond-band relative rounded-[2rem] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)]">
        <HiddenShoe n={1} className="right-6 bottom-6 rotate-12" />
        <Toran className="absolute -top-6 left-0 z-10 h-16 sm:h-24" />
        <div className="paper paper-frame rounded-[1.5rem] px-5 pt-20 pb-12 text-center sm:px-14">
          <p className="kicker text-maroon">卐 {t("letterTitle")} 卐</p>
          <p className="font-display lang-en-italic mt-6 text-xl font-semibold">{t("dear")}</p>
          <p className="mx-auto mt-4 max-w-[62ch] leading-relaxed text-ink-2">{t("p1")}</p>
          <p className="mt-3 text-ink-2">{t("groomFrom")}</p>
          <p className="font-semibold">{t("groomParents")}</p>
          <div className="my-6 grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
            <motion.img style={{ y: yL }} src={art("couple")} alt="" className="mx-auto hidden w-36 sm:block" />
            <div>
              <div className="font-display lang-en-italic text-[clamp(2.4rem,7vw,4rem)] leading-tight font-bold text-maroon">{t("chi")} {t("groom")}</div>
              <div className="font-verse text-lg text-ink-2 italic">{t("weds")}</div>
              <div className="font-display lang-en-italic text-[clamp(2.4rem,7vw,4rem)] leading-tight font-bold text-maroon">{t("chi")} {t("bride")}</div>
            </div>
            <motion.img style={{ y: yL }} src={art("couple")} alt="" className="mx-auto hidden w-36 -scale-x-100 sm:block" />
          </div>
          <p className="text-ink-2">{t("brideFrom")}</p>
          <p className="font-semibold">{t("brideParents")}</p>
          <p className="mx-auto mt-6 max-w-[62ch] leading-relaxed text-ink-2">{t("p2")}</p>
        </div>
      </motion.div>
    </section>
  );
}
