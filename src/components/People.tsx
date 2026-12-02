import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type MouseEvent } from "react";
import { BLESSINGS, FAMILY_A, FAMILY_B, KIDS, NO_LINES, PHONE_DISPLAY, PHONE_WA, VERSE, rsvpMessage } from "../content";
import { useI18n } from "../i18n";
import { burst, shower } from "../fx";
import { art } from "./Icons";
import { HiddenShoe, Magnetic } from "./Extras";
import { BoardingPass } from "./Pass";
import { SectionHead } from "./Plan";

function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const tm = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (m: string) => { setMsg(m); clearTimeout(tm.current); tm.current = setTimeout(() => setMsg(null), 1900); };
  const node = (
    <AnimatePresence>
      {msg && (
        <motion.div role="status" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
          className="fixed bottom-[calc(20px+env(safe-area-inset-bottom))] left-1/2 z-[95] -translate-x-1/2 rounded-full bg-cream px-5 py-2.5 font-semibold text-ink shadow-2xl">
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
  return { show, node };
}

async function copy(text: string, ok: () => void, bad: () => void) {
  try { await navigator.clipboard.writeText(text); ok(); } catch { bad(); }
}

export function Kids() {
  const { t, p } = useI18n();
  return (
    <section className="gutter mx-auto max-w-4xl py-20 text-center">
      <p className="kicker text-marigold">◆ {t("kidsTitle")} ◆</p>
      <div className="mt-6 grid gap-2">
        {VERSE.map((line, i) => (
          <motion.p key={i} initial={{ opacity: 0, y: 30, filter: "blur(6px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true }} transition={{ delay: i * 0.25, duration: 0.7 }}
            className="font-verse lang-en-italic text-[clamp(1.4rem,4vw,2.3rem)] leading-snug text-fg">{p(line)}</motion.p>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {KIDS.map((k, i) => (
          <motion.button key={k[2]} type="button" onClick={(e) => burst(e.clientX, e.clientY, 30)}
            initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.6 + i * 0.07, type: "spring" }}
            whileHover={{ y: -4, rotate: i % 2 ? 4 : -4 }}
            className="font-display cursor-pointer rounded-full bg-cream px-5 py-1.5 text-lg font-bold text-maroon shadow-lg">{p(k)}</motion.button>
        ))}
      </div>
    </section>
  );
}

export function Family() {
  const { t, p } = useI18n();
  const col = (title: string, list: typeof FAMILY_A, from: number) => (
    <div className="min-w-0">
      <h3 className="font-display lang-en-italic mb-4 text-2xl font-bold text-maroon">{title}</h3>
      <ul className="grid gap-1.5">
        {list.map((r, i) => (
          <motion.li key={r[2]} initial={{ opacity: 0, x: from }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.03 }} className="rounded-lg px-2 py-0.5 transition hover:bg-black/5">{p(r)}</motion.li>
        ))}
      </ul>
    </div>
  );
  return (
    <section className="gutter mx-auto max-w-5xl py-20">
      <div className="diamond-band rounded-[2rem] p-3">
        <div className="paper paper-frame relative rounded-[1.5rem] px-6 py-12 sm:px-12">
          <HiddenShoe n={3} className="top-5 left-5 -rotate-6" />
          <SectionHead kicker={t("familyKicker")} title={`${t("famA")} · ${t("famB")}`} dark={false} />
          <div className="mt-10 grid items-start gap-10 text-center md:grid-cols-[1fr_auto_1fr] md:text-left">
            {col(t("famA"), FAMILY_A, -20)}
            <img src={art("namaste")} alt="" className="mx-auto hidden w-24 self-center md:block" />
            {col(t("famB"), FAMILY_B, 20)}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Rsvp() {
  const { t, p, d, lang } = useI18n();
  const toast = useToast();
  const [name, setName] = useState("");
  const [n, setN] = useState(2);
  const [d1, setD1] = useState(true);
  const [d2, setD2] = useState(true);
  const [msg, setMsg] = useState("");
  const [yes, setYes] = useState(true);
  const [noTries, setNoTries] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const text = rsvpMessage(lang, name, n, d1, d2, msg, yes);
  const wa = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(text)}`;
  const lastNo = noTries >= NO_LINES.length - 1;

  // The "can't come" button runs away a few times before giving in
  const dodge = () => {
    if (lastNo) return;
    setNoTries((v) => v + 1);
    setNoPos({ x: (Math.random() - 0.5) * 220, y: (Math.random() - 0.5) * 90 });
  };
  const pickNo = (e: MouseEvent) => {
    if (!lastNo) { e.preventDefault(); dodge(); return; }
    setYes(false); setNoPos({ x: 0, y: 0 });
  };
  const pickYes = (e: MouseEvent) => {
    setYes(true); setNoTries(0); setNoPos({ x: 0, y: 0 });
    burst(e.clientX, e.clientY, 80);
  };
  const field = "w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-ink outline-none transition focus:border-maroon";

  return (
    <section id="rsvp" className="gutter mx-auto max-w-5xl py-24">
      <SectionHead kicker={t("rsvpKicker")} title={t("rsvpTitle")} />
      <div className="paper mt-10 grid gap-8 rounded-[2rem] p-6 sm:p-10 md:grid-cols-[1.1fr_.9fr]">
        <form className="grid content-start gap-5" onSubmit={(e) => e.preventDefault()}>
          <div className="relative flex min-h-16 flex-wrap items-center gap-3">
            <Magnetic strength={0.3}><motion.button type="button" onClick={pickYes} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              className={`cursor-pointer rounded-full px-6 py-3 font-bold shadow-lg ${yes ? "btn-gold" : "bg-ink/10 text-ink"}`}>
              ✓ {t("yesBtn")}
            </motion.button></Magnetic>
            <motion.button type="button" onPointerEnter={(e) => e.pointerType === "mouse" && dodge()} onClick={pickNo}
              animate={{ x: noPos.x, y: noPos.y, rotate: lastNo ? 0 : noTries * 7 }} transition={{ type: "spring", stiffness: 380, damping: 16 }}
              className={`cursor-pointer rounded-full border px-5 py-3 text-sm font-semibold ${!yes ? "border-maroon bg-maroon text-white" : "border-ink/25 text-ink-2"}`}>
              {p(NO_LINES[Math.min(noTries, NO_LINES.length - 1)])}
            </motion.button>
          </div>

          <label className="grid gap-1.5 font-semibold">{t("fName")}
            <input id="rsvp-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>

          <AnimatePresence initial={false}>
            {yes && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="grid gap-5 overflow-hidden">
                <div className="grid gap-1.5">
                  <span className="font-semibold">{t("fGuests")}</span>
                  <div className="flex w-fit items-center rounded-2xl border border-ink/15 bg-white">
                    <button type="button" aria-label="−" className="h-11 w-11 cursor-pointer text-xl" onClick={() => setN((v) => Math.max(1, v - 1))}>−</button>
                    <motion.span key={n} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="w-10 text-center text-lg font-bold tabular-nums">{d(n)}</motion.span>
                    <button type="button" aria-label="+" className="h-11 w-11 cursor-pointer text-xl" onClick={() => setN((v) => Math.min(30, v + 1))}>+</button>
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <span className="font-semibold">{t("fDays")}</span>
                  <div className="flex flex-wrap gap-2">
                    {([[d1, setD1, "day1Opt"], [d2, setD2, "day2Opt"]] as const).map(([v, set, k]) => (
                      <button key={k} type="button" aria-pressed={v} onClick={() => set(!v)}
                        className={`cursor-pointer rounded-full border px-4 py-2 font-semibold transition ${v ? "border-emerald bg-emerald text-fg" : "border-ink/20 bg-white text-ink-2"}`}>
                        {v ? "✓ " : ""}{t(k)}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <label className="grid gap-1.5 font-semibold">{t("fMsg")}
            <div className="flex flex-wrap gap-2">
              {BLESSINGS.map((b) => (
                <button key={b[2]} type="button" onClick={() => setMsg(p(b))}
                  className="cursor-pointer rounded-full border border-dashed border-ink/30 px-3 py-1 text-sm font-normal text-ink-2 hover:border-maroon hover:text-maroon">{p(b)}</button>
              ))}
            </div>
            <textarea id="rsvp-msg" className={`${field} min-h-24 font-normal`} value={msg} onChange={(e) => setMsg(e.target.value)} />
          </label>
        </form>

        <div className="grid content-start gap-3 rounded-3xl bg-[#e4ddd0] p-5">
          <p className="text-sm font-semibold text-ink-2">{t("preview")}</p>
          <motion.div layout className="rounded-2xl rounded-tl-sm bg-[#dcf8c6] p-4 text-[15px] whitespace-pre-wrap text-ink shadow">{text}</motion.div>
          <div className="mt-2 flex flex-wrap gap-2">
            <a href={wa} target="_blank" rel="noopener" onClick={() => shower(1600)}
              className="inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-5 py-3 font-bold text-white shadow-lg transition hover:bg-[#177a41]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z" /></svg>
              {t("sendWa")}
            </a>
            <button type="button" onClick={() => copy(text, () => toast.show(t("copied")), () => toast.show(t("copyFail")))}
              className="cursor-pointer rounded-full border border-ink/25 px-5 py-3 font-semibold text-ink hover:bg-white/60">{t("copyMsg")}</button>
          </div>
          <p className="text-xs text-ink-2">{t("waNote")}</p>
          {yes && <BoardingPass name={name} n={n} />}
        </div>
      </div>
      {toast.node}
    </section>
  );
}

export function Footer() {
  const { t, d } = useI18n();
  const toast = useToast();
  return (
    <footer className="gutter mx-auto max-w-5xl pt-10 pb-[calc(40px+env(safe-area-inset-bottom))]">
      <div className="grid items-center gap-8 rounded-[2rem] border border-gold/40 bg-fg/[.04] p-8 md:grid-cols-[1fr_auto]">
        <div className="min-w-0 text-center md:text-left">
          <p className="kicker text-marigold">{t("hostTitle")}</p>
          <p className="font-display mt-3 text-2xl font-semibold text-accent">{t("host1")}</p>
          <p className="font-display text-2xl font-semibold text-accent">{t("host2")}</p>
          <p className="font-display text-2xl font-semibold text-accent">{t("host3")}</p>
          <address className="mt-3 max-w-[50ch] text-fg/75 not-italic">{t("hostAddr")}</address>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <span className="font-semibold">{t("mobile")} <span className="select-all tabular-nums">{d(PHONE_DISPLAY)}</span></span>
            <button type="button" onClick={() => copy("+91 " + PHONE_DISPLAY, () => toast.show(t("copied")), () => toast.show(t("copyFail")))}
              className="cursor-pointer rounded-full border border-gold/50 px-4 py-1 text-sm hover:bg-fg/10">{t("copy")}</button>
          </div>
        </div>
        <motion.img src={art("mono")} alt="Chirag & Aashvika monogram" whileHover={{ rotate: -6, scale: 1.05 }}
          className="mx-auto w-40 rounded-[2rem] bg-cream p-3 md:w-48" />
      </div>
      <p className="mt-8 text-center text-sm text-fg/50">{t("madeWith")}</p>
      {toast.node}
    </footer>
  );
}
