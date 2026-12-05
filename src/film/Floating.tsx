import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { TRACKS } from "../copy";
import { useI18n } from "../i18n";
import { burst, dhol, shower } from "../fx";
import { musicSnapshot, startMusic, stopMusic, subscribeMusic } from "../music";

function CassetteIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 64 40" className="h-8 w-12" aria-hidden>
      <rect x="2" y="2" width="60" height="36" rx="6" fill="#ffd23f" stroke="#1a0a26" strokeWidth="3" />
      <rect x="12" y="9" width="40" height="15" rx="7.5" fill="#1a0a26" />
      {[22, 42].map((cx) => (
        <g key={cx} className={on ? "reel" : ""}>
          <circle cx={cx} cy="16.5" r="5.5" fill="#fff3dc" />
          <path d={`M${cx} 12.5v8M${cx - 4} 16.5h8`} stroke="#1a0a26" strokeWidth="1.6" />
        </g>
      ))}
      <path d="M18 38l4-8h20l4 8" fill="#ff2e88" stroke="#1a0a26" strokeWidth="2.5" />
    </svg>
  );
}

function Cassette() {
  const { t, p } = useI18n();
  const st = useSyncExternalStore(subscribeMusic, musicSnapshot);
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.92 }}
            className="card absolute right-0 bottom-[calc(100%+12px)] w-60 p-3">
            <p className="px-1 pb-2 text-xs font-extrabold tracking-widest text-ink/60 uppercase">🎵 {t("ostTitle")}</p>
            {TRACKS.map((tr, i) => (
              <button key={tr[2]} type="button" onClick={() => startMusic(i)} aria-pressed={st.on && st.track === i}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-left font-bold ${st.on && st.track === i ? "bg-pink text-white" : "hover:bg-yellow"}`}>
                <span className="w-5 text-center">{st.on && st.track === i ? "▶" : "♪"}</span>{p(tr)}
              </button>
            ))}
            {st.on && <button type="button" onClick={stopMusic} className="btn btn-ink btn-sm mt-2 w-full">⏹ {t("musicOn")}</button>}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t("ostTitle")} whileTap={{ scale: 0.9 }} whileHover={{ rotate: -6 }}
        className="grid h-14 w-16 cursor-pointer place-items-center rounded-2xl border-[3px] border-ink bg-cream shadow-[4px_4px_0_var(--color-ink)]">
        <CassetteIcon on={st.on} />
      </motion.button>
    </div>
  );
}

function SongBreak() {
  const { t } = useI18n();
  const [on, setOn] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("song-break", on);
    if (!on) return;
    const pattern = ["low", null, "high", "high", "low", "high", null, "high"] as const;
    let i = 0;
    const beat = setInterval(() => { const s = pattern[i++ % 8]; if (s) { try { dhol(s, undefined, 0.8); } catch { /* audio blocked */ } } }, 140);
    const party = setInterval(() => burst(Math.random() * innerWidth, innerHeight * (0.2 + Math.random() * 0.5), 35), 900);
    shower(1800);
    return () => { clearInterval(beat); clearInterval(party); document.documentElement.classList.remove("song-break"); };
  }, [on]);
  return (
    <>
      {on && <div className="disco" aria-hidden />}
      <motion.button type="button" onClick={() => setOn((v) => !v)} aria-pressed={on} whileTap={{ scale: 0.92 }}
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: "spring" }}
        className={`btn ${on ? "btn-ink" : "btn-pink"}`}>{on ? `■ ${t("songBreakOff")}` : `💃 ${t("songBreak")}`}</motion.button>
    </>
  );
}

export function Floating() {
  return (
    <div className="fixed right-[max(14px,env(safe-area-inset-right))] bottom-[calc(14px+env(safe-area-inset-bottom))] z-[75] flex flex-col items-end gap-3">
      <SongBreak />
      <Cassette />
    </div>
  );
}
