import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import Lenis from "lenis";
import { Cursor, Gate, Header } from "./components/Chrome";
import { Hero, Letter, Marquee } from "./components/Intro";
import { Events, Venue } from "./components/Plan";
import { FunCorner } from "./components/Fun";
import { Family, Footer, Kids, Rsvp } from "./components/People";
import { BaraatButton, Preloader } from "./components/Magic";
import { ShoeBadge, ThemePicker } from "./components/Extras";
import { Story } from "./components/Photos";
import { Booth } from "./components/Booth";
import { MusicToggle, NightLights } from "./components/Party";
import { useI18n } from "./i18n";
import { WEDDING_UTC } from "./content";

function wasOpened() {
  try { return sessionStorage.getItem("ca-open") === "1"; } catch { return false; }
}

export default function App() {
  const [open, setOpen] = useState(wasOpened);
  const [loading, setLoading] = useState(true);
  const doneLoading = useCallback(() => setLoading(false), []);
  const { t, d, lang } = useI18n();

  // Browser-tab jokes: days to go, and a nudge when the guest switches tabs
  useEffect(() => {
    const set = () => {
      if (document.hidden) { document.title = t("tabAway"); return; }
      const days = Math.ceil((WEDDING_UTC - Date.now()) / 86400000);
      document.title = days > 0 ? t("tabDays").replace("{n}", d(days)) : "Chirag ♥ Aashvika";
    };
    set();
    document.addEventListener("visibilitychange", set);
    const iv = setInterval(set, 60000);
    return () => { document.removeEventListener("visibilitychange", set); clearInterval(iv); };
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // Buttery smooth scrolling (skipped for reduced motion)
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -80 } });
    let id = 0;
    const raf = (t: number) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open && !loading ? "" : "hidden";
  }, [open, loading]);

  const onOpen = () => {
    try { sessionStorage.setItem("ca-open", "1"); } catch { /* ignore */ }
    setOpen(true);
  };

  return (
    <>
      <AnimatePresence>{loading && <Preloader key="pre" onDone={doneLoading} />}</AnimatePresence>
      {!open && <Gate onOpen={onOpen} />}
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Letter />
        <Story />
        <Events />
        <FunCorner />
        <Booth />
        <Venue />
        <Kids />
        <NightLights />
        <Family />
        <Rsvp />
      </main>
      <Footer />
      <Cursor />
      {open && <BaraatButton />}
      {open && (
        <div className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-[max(16px,env(safe-area-inset-left))] z-[75] flex flex-col-reverse items-start gap-3">
          <ThemePicker />
          <MusicToggle />
          <ShoeBadge />
        </div>
      )}
    </>
  );
}
