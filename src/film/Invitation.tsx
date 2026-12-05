import { motion } from "motion/react";
import { MANTRAS } from "../data";
import { useI18n } from "../i18n";
import { art } from "./ui";

function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden className={`absolute h-12 w-12 text-paper/70 ${className}`}>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 58V2h56" /><path d="M10 58V10h48" /><path d="M2 2l16 16" />
        <circle cx="21" cy="21" r="4" /><path d="M10 32c10 0 22-12 22-22" />
      </g>
    </svg>
  );
}

/** The formal invitation, set as an old silent-film intertitle card. */
export function Invitation() {
  const { t, p, lang } = useI18n();
  const name = (k: "groom" | "bride") => `${t("chi")} ${t(k)}`.trim();
  return (
    <section id="invite" className="relative overflow-hidden bg-night py-24 text-paper">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0" />
      <div aria-hidden className="scratches pointer-events-none absolute inset-0 opacity-70" />
      <div className="gutter relative mx-auto max-w-4xl">
        <motion.div initial={{ opacity: 0, scale: 0.94, y: 30 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9 }} className="intertitle flicker relative rounded-md px-5 py-14 text-center sm:px-14">
          <Corner className="top-3 left-3" /><Corner className="top-3 right-3 rotate-90" />
          <Corner className="right-3 bottom-3 rotate-180" /><Corner className="bottom-3 left-3 -rotate-90" />
          <img src={art("ganesh")} alt="" className="mx-auto h-20 w-20 brightness-0 invert" />
          <p className="mt-2 text-sm text-paper/75">{t("mantra")}</p>
          <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-paper/55">{MANTRAS.map((m) => `॥ ${p(m)} ॥`).join("  ")}</p>
          <div className="mt-8"><span className="ribbon">{t("itKicker")}</span></div>
          <h2 className="font-display mt-5 text-[clamp(1.9rem,6vw,3.3rem)] leading-tight text-yellow">卐 {t("letterTitle")} 卐</h2>
          <p className="mt-6 text-lg font-bold">{t("dear")}</p>
          <p className="mx-auto mt-3 max-w-[62ch] leading-relaxed text-paper/85">{t("p1")}</p>
          <p className="mt-4 text-paper/80">{t("groomFrom")}</p>
          <p className="font-bold">{t("groomParents")}</p>
          <div className="my-9">
            <motion.p initial={{ scale: 1.5, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 160, damping: 12 }}
              className="font-display poster-3d text-[clamp(2.4rem,8vw,4.6rem)] leading-tight text-pink">{name("groom")}</motion.p>
            <p className={lang === "en" ? "font-script my-1 text-4xl text-paper/85" : "my-1 text-xl font-bold text-paper/80 italic"}>{t("weds")}</p>
            <motion.p initial={{ scale: 1.5, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 160, damping: 12, delay: 0.2 }}
              className="font-display poster-3d poster-3d-yellow text-[clamp(2.4rem,8vw,4.6rem)] leading-tight text-teal">{name("bride")}</motion.p>
          </div>
          <p className="text-paper/80">{t("brideFrom")}</p>
          <p className="font-bold">{t("brideParents")}</p>
          <p className="mx-auto mt-6 max-w-[62ch] leading-relaxed text-paper/85">{t("p2")}</p>
        </motion.div>
      </div>
    </section>
  );
}
