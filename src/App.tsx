import { useEffect, useState } from "react";
import Lenis from "lenis";
import { Cursor, Gate, Header } from "./components/Chrome";
import { Hero, Letter, Marquee } from "./components/Intro";
import { Events, Venue } from "./components/Plan";
import { FunCorner } from "./components/Fun";
import { Family, Footer, Kids, Rsvp } from "./components/People";

function wasOpened() {
  try { return sessionStorage.getItem("ca-open") === "1"; } catch { return false; }
}

export default function App() {
  const [open, setOpen] = useState(wasOpened);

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
    document.body.style.overflow = open ? "" : "hidden";
  }, [open]);

  const onOpen = () => {
    try { sessionStorage.setItem("ca-open", "1"); } catch { /* ignore */ }
    setOpen(true);
  };

  return (
    <>
      {!open && <Gate onOpen={onOpen} />}
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Letter />
        <Events />
        <FunCorner />
        <Venue />
        <Kids />
        <Family />
        <Rsvp />
      </main>
      <Footer />
      <Cursor />
    </>
  );
}
