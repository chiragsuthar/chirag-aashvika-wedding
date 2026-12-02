import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type MouseEvent, type ReactNode, type RefObject } from "react";
import { useI18n } from "../i18n";
import { burst, hearts } from "../fx";
import { art } from "./Icons";
import { SectionHead } from "./Plan";

export const photo = (name: string) => `${import.meta.env.BASE_URL}photos/${name}.webp`;

/* Circular spinning "Save the date" badge */
function DateBadge() {
  const { t } = useI18n();
  const text = t("saveDate");
  return (
    <motion.div className="absolute -right-6 -bottom-6 z-10 h-28 w-28 sm:-right-10 sm:h-32 sm:w-32" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }}>
      <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-xl" aria-hidden>
        <circle cx="60" cy="60" r="58" fill="var(--color-maroon)" />
        <circle cx="60" cy="60" r="52" fill="none" stroke="#f3d488" strokeWidth=".8" strokeDasharray="2 3" />
        <defs><path id="ring" d="M60 60 m-42 0 a42 42 0 1 1 84 0 a42 42 0 1 1 -84 0" /></defs>
        <text fill="#f3d488" fontSize="11" fontWeight="600" letterSpacing="1.5" style={{ fontFamily: "var(--fb)" }}>
          <textPath href="#ring">{text + text}</textPath>
        </text>
        <text x="60" y="68" textAnchor="middle" fontSize="26" fill="#ffd1e0">♥</text>
      </svg>
    </motion.div>
  );
}

/* Big arched photo in the hero, slowly zooming as you scroll */
export function HeroPhoto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 60, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 1.1, duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
      className="relative mx-auto mt-10 w-[min(380px,78vw)]">
      <div className="absolute -inset-6 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(243_212_136/.35),transparent)] blur-2xl" />
      <div className="rounded-t-[999px] rounded-b-[2rem] p-[6px] shadow-[0_30px_70px_-25px_rgba(0,0,0,.8)]" style={{ background: "var(--gold-grad)" }}>
        <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[1.6rem] border-4 border-ivory">
          <motion.img src={photo("couple-portrait")} alt="Chirag and Aashvika" style={{ scale, y }}
            onDoubleClick={(e) => hearts(e.clientX, e.clientY)}
            className="aspect-[3/4] w-full object-cover object-[50%_25%]" draggable={false} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent" />
        </div>
      </div>
      <DateBadge />
    </motion.div>
  );
}

function Polaroid({ src, cap, rot, className, children, bounds }: { src: string; cap: string; rot: number; className: string; children?: ReactNode; bounds: RefObject<HTMLDivElement | null> }) {
  const tap = useRef(0);
  const onTap = (e: MouseEvent) => {
    const now = Date.now();
    if (now - tap.current < 320) hearts(e.clientX, e.clientY);
    tap.current = now;
  };
  return (
    <motion.figure drag dragConstraints={bounds} dragElastic={0.18} dragMomentum whileDrag={{ scale: 1.08, rotate: 0, zIndex: 30, cursor: "grabbing" }}
      initial={{ opacity: 0, y: 80, rotate: rot * 2 }} whileInView={{ opacity: 1, y: 0, rotate: rot }} viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 90, damping: 14 }} onClick={onTap} whileHover={{ scale: 1.03 }}
      className={`absolute cursor-grab touch-none bg-[#fffdf8] p-3 pb-4 shadow-[0_25px_50px_-15px_rgba(0,0,0,.7)] select-none ${className}`}>
      <span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-4deg] bg-marigold/70 shadow-sm" />
      <img src={src} alt="" draggable={false} className="pointer-events-none w-full" />
      <figcaption className="font-script mt-2 text-center text-2xl text-ink">{cap}</figcaption>
      {children}
    </motion.figure>
  );
}

export function Story() {
  const { t } = useI18n();
  const stage = useRef<HTMLDivElement>(null);
  return (
    <section id="story" className="gutter mx-auto max-w-5xl py-24">
      <SectionHead kicker={t("storyKicker")} title={t("storyTitle")} />
      <p className="mt-4 text-center text-ivory/70">{t("storyHint")}</p>
      <div ref={stage} className="relative mx-auto mt-10 h-[620px] max-w-4xl sm:h-[600px]">
        {/* soft spotlight */}
        <div className="absolute inset-0 rounded-[3rem] bg-[radial-gradient(60%_60%_at_50%_45%,rgb(243_212_136/.12),transparent)]" />
        <Polaroid src={photo("couple-portrait")} cap={t("cap2")} rot={-5} bounds={stage}
          className="top-0 left-[2%] w-[58%] sm:left-[12%] sm:w-[34%]" />
        <Polaroid src={photo("couple-selfie")} cap={t("cap1")} rot={6} bounds={stage}
          className="top-[46%] right-[2%] w-[72%] sm:top-[16%] sm:right-[8%] sm:w-[44%]" />
        <motion.img src={art("mono")} alt="" drag dragConstraints={stage} dragElastic={0.2} whileDrag={{ scale: 1.15 }}
          onClick={(e) => burst(e.clientX, e.clientY, 40)}
          initial={{ scale: 0, rotate: -30 }} whileInView={{ scale: 1, rotate: -8 }} viewport={{ once: true }} transition={{ delay: 0.5, type: "spring" }}
          className="absolute top-[30%] right-[6%] w-24 cursor-grab touch-none rounded-full bg-ivory p-2 shadow-xl sm:top-[66%] sm:left-[44%] sm:w-28" draggable={false} />
        <motion.div drag dragConstraints={stage} dragElastic={0.2} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.7, type: "spring" }}
          className="absolute bottom-[2%] left-[6%] cursor-grab touch-none text-6xl select-none sm:bottom-[8%] sm:left-[6%]" aria-hidden>🌼</motion.div>
        <motion.div drag dragConstraints={stage} dragElastic={0.2} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.85, type: "spring" }}
          className="absolute top-[4%] right-[10%] cursor-grab touch-none text-5xl select-none sm:top-[2%] sm:right-[46%]" aria-hidden>💌</motion.div>
      </div>
    </section>
  );
}
