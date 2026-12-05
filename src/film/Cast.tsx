import { motion } from "motion/react";
import { useRef, type MouseEvent } from "react";
import { KIDS } from "../data";
import { CREW } from "../copy";
import { useI18n } from "../i18n";
import { hearts } from "../fx";
import { Heading, photo } from "./ui";

const clean = (s: string) => s.replace(/\s*(સાથે|के साथ)\s*$/, "").replace(/[,.\s]+$/, "");

function Still({ src, className }: { src: string; className: string }) {
  const last = useRef(0);
  const tap = (e: MouseEvent) => { const now = Date.now(); if (now - last.current < 330) hearts(e.clientX, e.clientY); last.current = now; };
  return (
    <motion.div onClick={tap} whileHover={{ scale: 1.04, rotate: 1 }} className="shrink-0 cursor-pointer border-[5px] border-paper bg-paper">
      <img src={photo(src)} alt="Chirag and Aashvika" className={`block w-auto select-none ${className}`} draggable={false} />
    </motion.div>
  );
}

function RoleCard({ color, emoji, name, role, lines, tilt }: { color: string; emoji: string; name: string; role: string; lines: string[]; tilt: number }) {
  const { t } = useI18n();
  return (
    <motion.article initial={{ y: 50, opacity: 0, rotate: tilt * 3 }} whileInView={{ y: 0, opacity: 1, rotate: tilt }} viewport={{ once: true }}
      whileHover={{ rotate: 0, y: -6 }} transition={{ type: "spring", stiffness: 120, damping: 14 }} className="card relative overflow-hidden">
      <div className={`${color} flex items-center justify-between border-b-[3px] border-ink px-5 py-3`}>
        <span className="font-display text-lg text-white drop-shadow-[2px_2px_0_var(--color-ink)]">{role}</span>
        <span className="text-3xl">{emoji}</span>
      </div>
      <div className="p-6">
        <p className="font-display poster-3d-sm text-[clamp(2.4rem,6vw,3.6rem)] leading-tight text-yellow">{name}</p>
        {lines.map((l, i) => <p key={i} className={`mt-2 ${i === 0 ? "font-bold" : "text-ink/70"}`}>{l}</p>)}
      </div>
      <span className="font-display absolute top-[4.6rem] right-4 rotate-12 rounded-md border-[3px] border-red px-2 py-0.5 text-sm text-red uppercase">{t("leadRole")}</span>
    </motion.article>
  );
}

export function Cast() {
  const { t, p } = useI18n();
  return (
    <section id="cast" className="relative py-24">
      <div className="gutter mx-auto max-w-6xl">
        <Heading kicker={t("castKicker")} title={t("castTitle")} />
        <motion.div initial={{ rotate: -3, y: 40, opacity: 0 }} whileInView={{ rotate: -1.5, y: 0, opacity: 1 }} viewport={{ once: true }}
          className="filmstrip mt-12 rounded-xl border-[3px] border-ink shadow-[8px_8px_0_var(--color-ink)]">
          <div className="overflow-x-auto [scrollbar-width:none]">
            <div className="mx-auto flex w-max items-center gap-5 px-6">
              <Still src="couple-portrait" className="h-64 sm:h-80" />
              <Still src="couple-selfie" className="h-36 sm:h-52" />
            </div>
          </div>
        </motion.div>
        <p className="mt-4 text-center text-sm font-semibold text-ink/60">{t("stillsHint")}</p>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <RoleCard color="bg-teal" emoji="🤵" name={t("groom")} role={t("asGroom")} lines={[clean(t("groomParents")), clean(t("groomFrom"))]} tilt={-1.5} />
          <RoleCard color="bg-pink" emoji="👰" name={t("bride")} role={t("asBride")} lines={[clean(t("brideParents")), clean(t("brideFrom"))]} tilt={1.5} />
        </div>
        <div className="mt-14 text-center">
          <p className="font-display text-2xl">🎬 {t("crewTitle")}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {CREW.map((c) => (
              <motion.div key={c.role[2]} whileHover={{ y: -4, rotate: -2 }} className="rounded-2xl border-[3px] border-ink bg-cream px-4 py-2 shadow-[4px_4px_0_var(--color-ink)]">
                <p className="text-xs font-extrabold tracking-widest text-ink/60 uppercase">{p(c.role)}</p>
                <p className="font-display text-lg">{p(c.name)}</p>
              </motion.div>
            ))}
            <motion.div whileHover={{ y: -4, rotate: 2 }} className="rounded-2xl border-[3px] border-ink bg-yellow px-4 py-2 shadow-[4px_4px_0_var(--color-ink)]">
              <p className="text-xs font-extrabold tracking-widest text-ink/60 uppercase">{t("crSpecial")}</p>
              <p className="font-display text-lg">{KIDS.map((k) => p(k)).join(", ")}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
