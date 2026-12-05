import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { EVENTS, FAMILY_A, FAMILY_B, KIDS, PHONE_DISPLAY, VERSE } from "../data";
import { CREW } from "../copy";
import { useI18n } from "../i18n";
import { burst, shower } from "../fx";
import { art, copyText, reducedMotion, useToast } from "./ui";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <p className="mb-2 text-sm font-extrabold tracking-[.25em] text-yellow uppercase">{title}</p>
      {children}
    </div>
  );
}

/** Rolling end credits with the whole family, plus a post-credit scene. */
export function Credits() {
  const { t, p, lang } = useI18n();
  const box = useRef<HTMLDivElement>(null), roll = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const ctl = useRef<ReturnType<typeof animate> | null>(null);
  const [paused, setPaused] = useState(false);
  const [fast, setFast] = useState(false);
  const [post, setPost] = useState(false);
  const still = reducedMotion();
  const state = useRef({ paused, fast });
  state.current = { paused, fast };

  useEffect(() => {
    if (still) return;
    let gone = false;
    const run = () => {
      const b = box.current, r = roll.current;
      if (gone || !b || !r) return;
      ctl.current?.stop();
      const from = b.clientHeight, to = -r.offsetHeight;
      ctl.current = animate(y, [from, to], { duration: (from - to) / 40, ease: "linear", repeat: Infinity });
      ctl.current.speed = state.current.fast ? 2.6 : 1;
      if (state.current.paused) ctl.current.pause();
    };
    run();
    document.fonts?.ready.then(run);
    return () => { gone = true; ctl.current?.stop(); };
  }, [lang, still, y]);
  useEffect(() => { const c = ctl.current; if (!c) return; if (paused) c.pause(); else c.play(); }, [paused]);
  useEffect(() => { if (ctl.current) ctl.current.speed = fast ? 2.6 : 1; }, [fast]);

  return (
    <section id="credits" className="relative overflow-hidden bg-black py-20 text-paper">
      <div aria-hidden className="scratches pointer-events-none absolute inset-0 opacity-60" />
      <div className="gutter relative mx-auto max-w-3xl text-center">
        <span className="ribbon">{t("crKicker")}</span>
        <div ref={box} onClick={() => setPaused((v) => !v)}
          className={`relative mt-8 h-[72vh] max-h-[680px] cursor-pointer rounded-2xl border-2 border-paper/15 ${still ? "overflow-y-auto" : "overflow-hidden"}`}>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-black to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-black to-transparent" />
          <motion.div ref={roll} style={{ y }} className="mx-auto grid max-w-xl gap-14 px-4 py-12">
            <p className={`${lang === "en" ? "font-shade text-pink" : "font-display poster-3d text-yellow"} text-[clamp(2.6rem,9vw,4.4rem)] leading-none`}>{t("shubh")}</p>
            <Block title={t("starring")}><p className="font-display text-3xl text-pink">{t("groom")} ♥ {t("bride")}</p></Block>
            <div className="grid gap-3">
              {CREW.map((c) => (
                <div key={c.role[2]} className="grid grid-cols-2 items-center gap-4">
                  <span className="text-right text-sm tracking-widest text-paper/60 uppercase">{p(c.role)}</span>
                  <span className="font-display text-left text-lg">{p(c.name)}</span>
                </div>
              ))}
            </div>
            <Block title={t("famA")}>{FAMILY_A.map((r) => <p key={r[2]} className="text-lg">{p(r)}</p>)}</Block>
            <Block title={t("famB")}>{FAMILY_B.map((r) => <p key={r[2]} className="text-lg">{p(r)}</p>)}</Block>
            <Block title={t("crMameru")}>{(EVENTS[1].more ?? []).map((r) => <p key={r[2]} className="text-lg">{p(r)}</p>)}</Block>
            <Block title={t("crSpecial")}><p className="font-display text-xl">{KIDS.map((k) => p(k)).join(" · ")}</p></Block>
            <Block title={t("crSong")}>
              <p className="text-paper/70 italic">“{t("kidsTitle")}”</p>
              {VERSE.map((v, i) => <p key={i} className="text-lg">{p(v)}</p>)}
            </Block>
            <Block title={t("hostTitle")}><p className="text-lg">{t("host1")}</p><p className="text-lg">{t("host2")}</p><p className="text-lg">{t("host3")}</p></Block>
            <p className="text-sm text-paper/60">{t("crDisclaimer")}</p>
            <p className="font-display text-3xl text-yellow">{t("theEnd")}</p>
          </motion.div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => setPaused((v) => !v)} className="btn btn-paper btn-sm">{paused ? `▶ ${t("resume")}` : `⏸ ${t("pause")}`}</button>
          <button type="button" aria-pressed={fast} onClick={() => setFast((v) => !v)} className={`btn btn-sm ${fast ? "btn-pink" : "btn-yellow"}`}>⏩ {t("faster")}</button>
        </div>
        <button type="button" onClick={(e) => { setPost(true); burst(e.clientX, e.clientY, 60); shower(1200); }} className="mt-10 cursor-pointer text-sm text-paper/70 underline">{t("postCredit")}</button>
        {post && (
          <motion.p initial={{ scale: 0.6, opacity: 0, rotate: -3 }} animate={{ scale: 1, opacity: 1, rotate: -1 }} transition={{ type: "spring", stiffness: 220, damping: 12 }}
            className="font-display mx-auto mt-5 max-w-lg rounded-2xl border-[3px] border-paper bg-pink px-5 py-4 text-xl text-white shadow-[6px_6px_0_var(--color-yellow)]">
            🥁 {t("postCreditText")} 💃
          </motion.p>
        )}
      </div>
    </section>
  );
}

export function Footer() {
  const { t, d } = useI18n();
  const toast = useToast();
  return (
    <footer className="relative py-16">
      <div className="gutter mx-auto max-w-5xl">
        <div className="card relative grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
          <div className="min-w-0 text-center md:text-left">
            <span className="ribbon">{t("hostTitle")}</span>
            <p className="font-display mt-5 text-2xl text-pink">{t("host1")}</p>
            <p className="font-display text-2xl text-pink">{t("host2")}</p>
            <p className="font-display text-2xl text-pink">{t("host3")}</p>
            <address className="mt-3 max-w-[52ch] text-ink/75 not-italic">{t("hostAddr")}</address>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <span className="font-bold">📞 {t("mobile")} <span className="select-all tabular-nums">{d(PHONE_DISPLAY)}</span></span>
              <button type="button" onClick={async () => toast.show((await copyText("+91 " + PHONE_DISPLAY)) ? t("copied") : t("copyFail"))} className="btn btn-paper btn-sm">{t("copy")}</button>
            </div>
          </div>
          <motion.img src={art("mono")} alt="Chirag & Aashvika monogram" whileHover={{ rotate: -6, scale: 1.05 }}
            className="mx-auto w-36 rounded-2xl border-[3px] border-ink bg-cream p-2 shadow-[4px_4px_0_var(--color-ink)] md:w-44" />
        </div>
        <p className="mt-8 text-center text-sm font-semibold text-ink/60">{t("madeWith")}</p>
      </div>
      {toast.node}
    </footer>
  );
}
