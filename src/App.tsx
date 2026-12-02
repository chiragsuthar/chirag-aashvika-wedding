import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import Lenis from "lenis";
import { Cursor, Gate, Header } from "./components/Chrome";
import { Hero, Letter, Marquee } from "./components/Intro";
import { Events, Venue } from "./components/Plan";
import { FunCorner } from "./components/Fun";
import { Family, Footer, Kids, Rsvp } from "./components/People";
import { BaraatButton, MandapScroll, Preloader } from "./components/Magic";
import { ShoeBadge, ThemePicker } from "./components/Extras";
import { Story } from "./components/Photos";

function wasOpened() {
  try { return sessionStorage.getItem("ca-open") === "1"; } catch { return false; }
}

export default function App() {
  const [open, setOpen] = useState(wasOpened);
  const [loading, setLoading] = useState(true);
  const doneLoading = useCallback(() => setLoading(false), []);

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
        <MandapScroll />
        <Events />
        <FunCorner />
        <Venue />
        <Kids />
        <Family />
        <Rsvp />
      </main>
      <Footer />
      <Cursor />
      {open && <BaraatButton />}
      {open && (
        <div className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-[max(16px,env(safe-area-inset-left))] z-[75] flex flex-col-reverse items-start gap-3">
          <ThemePicker />
          <ShoeBadge />
        </div>
      )}
    </>
  );
}
