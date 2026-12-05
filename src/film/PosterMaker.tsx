import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { POSTER_ROLES, POSTER_STYLES } from "../copy";
import type { Lang } from "../data";
import { useI18n } from "../i18n";
import { burst, shutter } from "../fx";
import { BODY, canShareFiles, canvasToBlob, displayFont, downloadBlob, fontsFor, shareBlob } from "../draw";
import { Heading, photo } from "./ui";

const W = 1080, H = 1350, CX = 540, CY = 620, R = 300, INK = "#1a0a26";
type Sty = { text: string; name: string; nameDepth: string; title: string; titleDepth: string; ribbon: string; burst: string; band: string; bandText: string; glow?: string };
const STY: Sty[] = [
  { text: INK, name: "#00b3a4", nameDepth: "#ff2e88", title: "#ff2e88", titleDepth: "#00b3a4", ribbon: "#ff2e88", burst: "#ff2e88", band: INK, bandText: "#ffd23f" },
  { text: "#fff3dc", name: "#ffd23f", nameDepth: "#ff2e88", title: "#ff2e88", titleDepth: "#00b3a4", ribbon: "#00b3a4", burst: "#ffd23f", band: "#ff2e88", bandText: "#fff", glow: "rgba(255,46,136,.9)" },
  { text: INK, name: "#ffd23f", nameDepth: "#ff2e88", title: "#fff3dc", titleDepth: "#ff2e88", ribbon: "#ff2e88", burst: "#ffd23f", band: INK, bandText: "#ffd23f" },
];

function background(g: CanvasRenderingContext2D, si: number) {
  if (si === 0) {
    g.fillStyle = "#ffd23f"; g.fillRect(0, 0, W, H);
    g.save(); g.translate(CX, CY); g.fillStyle = "rgba(255,122,31,.55)";
    for (let i = 0; i < 18; i++) { g.rotate((Math.PI * 2) / 18); g.beginPath(); g.moveTo(0, 0); g.lineTo(-115, -1600); g.lineTo(115, -1600); g.closePath(); g.fill(); }
    g.restore();
  } else if (si === 1) {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#3b0f6e"); gr.addColorStop(1, "#13051f");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${(Math.random() * 0.8).toFixed(2)})`; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 2.4, 0, Math.PI * 2); g.fill(); }
  } else {
    g.fillStyle = "#00b3a4"; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,243,220,.24)";
    for (let y = 0, row = 0; y < H + 26; y += 26, row++) for (let x = row % 2 ? 13 : 0; x < W + 26; x += 26) { g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); }
  }
}

function starPath(g: CanvasRenderingContext2D, r1: number, r2: number, n: number) {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = (Math.PI * i) / n - Math.PI / 2; const x = CX + r * Math.cos(a), y = CY + r * Math.sin(a); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.closePath();
}

function fit(g: CanvasRenderingContext2D, text: string, lang: Lang, max: number, maxW: number, kind: "display" | "body", weight = 800) {
  let px = max;
  const f = () => (kind === "display" ? displayFont(lang, px) : `${weight} ${px}px ${BODY[lang]}`);
  g.font = f();
  while (g.measureText(text).width > maxW && px > 16) { px -= 3; g.font = f(); }
  return px;
}

function extruded(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, fill: string, depth: string, glow?: string) {
  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
  const n = Math.max(6, Math.round(px / 12));
  for (let i = n; i >= 1; i--) { g.fillStyle = i > n * 0.66 || i <= n * 0.25 ? INK : depth; g.fillText(text, x + i * 1.5, y + i * 1.5); }
  if (glow) { g.shadowColor = glow; g.shadowBlur = 30; }
  g.lineWidth = Math.max(4, px * 0.08); g.strokeStyle = INK; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
  g.shadowBlur = 0; g.shadowColor = "transparent";
}

type Words = { presents: string; name: string; role: string; title: string; sub: string; billing: string; band: string; rating: string };

function buildOverlay(si: number, lang: Lang, w: Words) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!, S = STY[si];
  background(g, si);
  starPath(g, R + 72, R + 34, 22); g.fillStyle = S.burst; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(CX, CY, R, 0, Math.PI * 2); g.fill(); g.restore();
  g.lineWidth = 14; g.strokeStyle = INK; g.beginPath(); g.arc(CX, CY, R + 5, 0, Math.PI * 2); g.stroke();

  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = S.text;
  const pres = `★ ${w.presents} ★`;
  fit(g, pres, lang, 30, W - 170, "body", 800); g.fillText(pres, CX, 100);
  extruded(g, w.name, CX, 232, fit(g, w.name, lang, 116, W - 150, "display"), S.name, S.nameDepth, S.glow);

  // role ribbon across the bottom of the photo
  g.save(); g.translate(CX, 950); g.rotate(-0.04);
  fit(g, w.role, lang, 54, 740, "display");
  const rw = g.measureText(w.role).width + 150, rh = 104;
  g.beginPath(); g.moveTo(-rw / 2, -rh / 2); g.lineTo(rw / 2, -rh / 2); g.lineTo(rw / 2 - 34, 0); g.lineTo(rw / 2, rh / 2); g.lineTo(-rw / 2, rh / 2); g.lineTo(-rw / 2 + 34, 0); g.closePath();
  g.fillStyle = S.ribbon; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(w.role, 0, 5);
  g.restore();

  extruded(g, w.title, CX, 1098, fit(g, w.title, lang, 146, W - 130, "display"), S.title, S.titleDepth, S.glow);
  g.textAlign = "center"; g.fillStyle = S.text;
  fit(g, w.sub, lang, 38, W - 170, "body", 800); g.fillText(w.sub, CX, 1190);
  g.globalAlpha = 0.85; fit(g, w.billing, lang, 21, W - 150, "body", 700); g.fillText(w.billing, CX, 1234); g.globalAlpha = 1;
  g.fillStyle = S.band; g.fillRect(0, H - 92, W, 92);
  g.fillStyle = S.bandText; const band = `★ ${w.band} ★`; fit(g, band, lang, 36, W - 130, "display"); g.fillText(band, CX, H - 32);

  // certificate badge
  g.save(); g.translate(930, 320); g.rotate(-0.22);
  g.beginPath(); g.arc(0, 0, 72, 0, Math.PI * 2); g.fillStyle = "#fffaf0"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#e8361f"; g.font = '400 74px "Bungee", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("U", 0, -10);
  g.fillStyle = INK; fit(g, w.rating, lang, 18, 112, "body", 800); g.fillText(w.rating, 0, 40);
  g.restore();

  // frame + print dots
  g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(8, 8, W - 16, H - 16);
  g.fillStyle = "rgba(26,10,38,.06)";
  for (let y = 0, row = 0; y < H; y += 12, row++) for (let x = row % 2 ? 6 : 0; x < W; x += 12) { g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); }
  return c;
}

function drawPhoto(g: CanvasRenderingContext2D, src: CanvasImageSource, sw: number, sh: number, mirror: boolean) {
  const s = Math.max((2 * R) / sw, (2 * R) / sh), dw = sw * s, dh = sh * s;
  const dx = CX - dw / 2, dy = CY - R + (2 * R - dh) * 0.3;
  g.save(); g.beginPath(); g.arc(CX, CY, R, 0, Math.PI * 2); g.clip();
  if (mirror) { g.translate(CX, 0); g.scale(-1, 1); g.translate(-CX, 0); }
  g.drawImage(src, dx, dy, dw, dh);
  g.restore();
}

export function PosterMaker() {
  const { t, p, d, lang } = useI18n();
  const cv = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const still = useRef<{ src: CanvasImageSource; w: number; h: number } | null>(null);
  const [ver, setVer] = useState(0);
  const [live, setLive] = useState(false);
  const [sample, setSample] = useState(true);
  const [name, setName] = useState("");
  const [role, setRole] = useState(0);
  const [style, setStyle] = useState(0);
  const [overlay, setOverlay] = useState<HTMLCanvasElement | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const canShare = useMemo(canShareFiles, []);

  useEffect(() => {
    const img = new Image();
    img.onload = () => { if (!still.current) { still.current = { src: img, w: img.naturalWidth, h: img.naturalHeight }; setVer((v) => v + 1); } };
    img.src = photo("couple-portrait");
  }, []);

  useEffect(() => {
    let alive = true;
    const words: Words = {
      presents: t("presents"), name: name.trim() || t("pmNamePh"), role: p(POSTER_ROLES[role]), title: t("shubh"),
      sub: `${t("groom")} ♥ ${t("bride")} · ${d("24·01·2027")}`, billing: t("billing"), band: `${t("nowShowing")} · ${t("venueName")}`, rating: t("rating"),
    };
    const make = () => buildOverlay(style, lang, words);
    setOverlay(make());
    fontsFor(lang, words.name + words.title + words.role).then(() => { if (alive) setOverlay(make()); });
    return () => { alive = false; };
  }, [style, role, name, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const c = cv.current; if (!c) return;
    const g = c.getContext("2d")!;
    let raf = 0;
    const render = () => {
      g.clearRect(0, 0, W, H);
      g.fillStyle = INK; g.beginPath(); g.arc(CX, CY, R, 0, Math.PI * 2); g.fill();
      const v = video.current;
      if (live && v && v.videoWidth) drawPhoto(g, v, v.videoWidth, v.videoHeight, true);
      else if (still.current) drawPhoto(g, still.current.src, still.current.w, still.current.h, false);
      if (overlay) g.drawImage(overlay, 0, 0);
      if (live) raf = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(raf);
  }, [live, overlay, ver]);

  const stopCam = () => { stream.current?.getTracks().forEach((tr) => tr.stop()); stream.current = null; setLive(false); };
  useEffect(() => () => { stream.current?.getTracks().forEach((tr) => tr.stop()); }, []);
  const openCam = async () => {
    setErr(null);
    if (!navigator.mediaDevices?.getUserMedia) { setErr(t("camError")); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      stream.current = s;
      const v = video.current!; v.srcObject = s; await v.play();
      setLive(true); setSample(false);
    } catch { setErr(t("camError")); }
  };
  const capture = () => {
    const v = video.current; if (!v || !v.videoWidth) return;
    const sc = document.createElement("canvas"); sc.width = v.videoWidth; sc.height = v.videoHeight;
    const sg = sc.getContext("2d")!; sg.translate(sc.width, 0); sg.scale(-1, 1); sg.drawImage(v, 0, 0);
    still.current = { src: sc, w: sc.width, h: sc.height };
    stopCam(); setVer((x) => x + 1);
    setFlash(true); setTimeout(() => setFlash(false), 220);
    try { shutter(); } catch { /* audio blocked */ }
    const r = cv.current?.getBoundingClientRect(); if (r) burst(r.left + r.width / 2, r.top + r.height / 3, 70);
  };
  const snap = () => {
    if (count !== null) return;
    let n = 3; setCount(n);
    const iv = setInterval(() => { n--; if (n <= 0) { clearInterval(iv); setCount(null); capture(); } else setCount(n); }, 750);
  };
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    const img = new Image();
    img.onload = () => { stopCam(); still.current = { src: img, w: img.naturalWidth, h: img.naturalHeight }; setSample(false); setVer((v) => v + 1); };
    img.src = URL.createObjectURL(f);
  };
  const file = "my-shubh-vivah-poster.jpg";
  const doDownload = async () => { const b = cv.current && (await canvasToBlob(cv.current)); if (b) downloadBlob(b, file); };
  const doShare = async () => { const b = cv.current && (await canvasToBlob(cv.current)); if (b) await shareBlob(b, file, `${t("shubh")} · Chirag ♥ Aashvika`); };

  return (
    <section id="make-poster" className="relative overflow-hidden bg-yellow py-24">
      <div aria-hidden className="halftone pointer-events-none absolute inset-0 opacity-50" />
      <div className="gutter relative mx-auto max-w-6xl">
        <Heading kicker={t("pmKicker")} title={t("pmTitle")} />
        <p className="mx-auto mt-4 max-w-xl text-center font-semibold">{t("pmDesc")}</p>
        <div className="mt-12 grid items-start gap-10 md:grid-cols-[minmax(0,430px)_1fr]">
          <motion.div initial={{ rotate: -4, y: 40, opacity: 0 }} whileInView={{ rotate: -1.5, y: 0, opacity: 1 }} viewport={{ once: true }}
            className="relative mx-auto w-full max-w-[430px]">
            <canvas ref={cv} width={W} height={H} aria-label={t("pmTitle")} className="block w-full rounded-[18px] border-[4px] border-ink shadow-[10px_10px_0_var(--color-ink)]" />
            <video ref={video} playsInline muted className="pointer-events-none absolute top-0 left-0 h-px w-px opacity-0" />
            {sample && <span className="absolute top-4 left-4 rounded-full border-2 border-ink bg-cream px-3 py-1 text-xs font-bold">{t("sample")}</span>}
            <AnimatePresence>
              {count !== null && (
                <motion.div key={count} initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
                  className="font-display pointer-events-none absolute inset-0 grid place-items-center text-[8rem] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,.6)]">{d(count)}</motion.div>
              )}
            </AnimatePresence>
            {flash && <div className="pointer-events-none absolute inset-0 rounded-[18px] bg-white" />}
          </motion.div>

          <div className="card grid min-w-0 content-start gap-6 p-5 sm:p-7">
            <label className="grid gap-2 font-bold">{t("pmName")}
              <input id="pm-name" className="field" value={name} maxLength={28} onChange={(e) => setName(e.target.value)} placeholder={t("pmNamePh")} autoComplete="name" />
            </label>
            <div>
              <p className="mb-2 font-bold">{t("pmRole")}</p>
              <div className="flex flex-wrap gap-2">{POSTER_ROLES.map((r, i) => <button key={r[2]} type="button" className="chip" aria-pressed={role === i} onClick={() => setRole(i)}>{p(r)}</button>)}</div>
            </div>
            <div>
              <p className="mb-2 font-bold">{t("pmStyle")}</p>
              <div className="flex flex-wrap gap-2">{POSTER_STYLES.map((s, i) => <button key={s[2]} type="button" className="chip" aria-pressed={style === i} onClick={() => setStyle(i)}>{["🌞", "🌃", "📼"][i]} {p(s)}</button>)}</div>
            </div>
            <div className="flex flex-wrap gap-3">
              {live ? (
                <>
                  <motion.button type="button" onClick={snap} whileTap={{ scale: 0.92 }} className="btn btn-pink !px-8 !text-lg">📸 {t("snap")}</motion.button>
                  <button type="button" onClick={stopCam} className="btn btn-paper">{t("camClose")}</button>
                </>
              ) : (
                <>
                  <button type="button" onClick={openCam} className="btn btn-pink">📷 {t("camOpen")}</button>
                  <label className="btn btn-paper">🖼️ {t("upload")}<input type="file" accept="image/*" className="sr-only" onChange={onFile} /></label>
                </>
              )}
            </div>
            {err && <p className="rounded-2xl border-2 border-ink bg-pink/15 px-4 py-2 text-sm font-bold">{err}</p>}
            <div className="flex flex-wrap gap-3 border-t-[3px] border-dashed border-ink/30 pt-5">
              <button type="button" onClick={doDownload} className="btn btn-yellow">⬇️ {t("download")}</button>
              {canShare && <button type="button" onClick={doShare} className="btn btn-teal">📤 {t("share")}</button>}
            </div>
            <p className="text-sm text-ink/60">🔒 {t("boothPrivacy")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
