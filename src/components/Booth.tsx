import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type PointerEvent as RPointerEvent } from "react";
import { BADGES, FRAME_NAMES, HASHTAGS, STICKERS, type Lang } from "../content";
import { useI18n } from "../i18n";
import { burst, pop, shutter } from "../fx";
import {
  EMOJI_FONT, bodyFont, canShareFiles, canvasToBlob, diamond, displayFont, downloadBlob, drawToran, fontsFor, roundRect, shareBlob,
} from "../draw";
import { SectionHead } from "./Plan";
import { photo } from "./Photos";

const W = 1080, H = 1350;
const ARCH = { x: 80, y: 190, w: 920, h: 880 };
type Frame = { bg: [string, string]; band: string; trim: string; text: string; accent: string; swatch: string };
const FRAMES: Frame[] = [
  { bg: ["#fffaf3", "#fde1e4"], band: "#7a1033", trim: "#e8c36a", text: "#7a1033", accent: "#c2185b", swatch: "#fde1e4" },
  { bg: ["#6b0f33", "#2a0717"], band: "#e8c36a", trim: "#7a1033", text: "#f6d98c", accent: "#ffd1e0", swatch: "#6b0f33" },
  { bg: ["#ffe08a", "#f29d38"], band: "#a3123f", trim: "#fff3c4", text: "#6b0f2a", accent: "#7a1033", swatch: "#f6b73c" },
];

function archPath(g: CanvasRenderingContext2D) {
  const { x, y, w, h } = ARCH, r = w / 2;
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x, y + r);
  g.arc(x + r, y + r, r, Math.PI, 0);
  g.lineTo(x + w, y + h);
  g.closePath();
}

function drawCover(g: CanvasRenderingContext2D, src: CanvasImageSource, sw: number, sh: number, mirror: boolean) {
  const { x, y, w, h } = ARCH;
  const s = Math.max(w / sw, h / sh), dw = sw * s, dh = sh * s;
  const dx = x + (w - dw) / 2, dy = y + (h - dh) * 0.3;
  g.save();
  archPath(g); g.clip();
  if (mirror) { g.translate(x + w / 2, 0); g.scale(-1, 1); g.translate(-(x + w / 2), 0); }
  g.drawImage(src, dx, dy, dw, dh);
  g.restore();
}

function buildOverlay(f: Frame, lang: Lang, names: string, date: string, tag: string, badge: string | null) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, f.bg[0]); bg.addColorStop(1, f.bg[1]);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // diamond border band
  const band = 26;
  g.fillStyle = f.band;
  g.fillRect(0, 0, W, band); g.fillRect(0, H - band, W, band); g.fillRect(0, 0, band, H); g.fillRect(W - band, 0, band, H);
  g.fillStyle = f.trim;
  for (let x = band / 2; x < W; x += band) { diamond(g, x, band / 2, 7); diamond(g, x, H - band / 2, 7); }
  for (let y = band * 1.5; y < H - band; y += band) { diamond(g, band / 2, y, 7); diamond(g, W - band / 2, y, 7); }
  g.strokeStyle = f.trim; g.lineWidth = 2;
  g.strokeRect(band + 12, band + 12, W - 2 * (band + 12), H - 2 * (band + 12));
  // window for the photo
  g.save(); g.globalCompositeOperation = "destination-out"; archPath(g); g.fill(); g.restore();
  g.lineWidth = 14; g.strokeStyle = "#d4a24c"; archPath(g); g.stroke();
  g.lineWidth = 3; g.strokeStyle = "#fff3c4"; archPath(g); g.stroke();
  drawToran(g, W, 44);
  // names, date, hashtag
  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = f.text;
  let px = 86;
  g.font = displayFont(lang, px);
  while (g.measureText(names).width > W - 160 && px > 40) { px -= 4; g.font = displayFont(lang, px); }
  g.fillText(names, W / 2, 1192);
  g.font = bodyFont(lang, 38, 600); g.fillText(date, W / 2, 1246);
  g.fillStyle = f.accent; g.font = bodyFont("en", 34, 700); g.fillText(tag, W / 2, 1294);
  // badge pill over the bottom of the photo
  if (badge) {
    g.save(); g.translate(W / 2, 1070); g.rotate(-0.05);
    g.font = bodyFont(lang, 40, 700);
    const pw = g.measureText(badge).width + 76, ph = 78;
    g.fillStyle = "#e0457b"; roundRect(g, -pw / 2, -ph / 2, pw, ph, ph / 2); g.fill();
    g.lineWidth = 5; g.strokeStyle = "#fff"; g.stroke();
    g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(badge, 0, 3);
    g.restore();
  }
  return c;
}

export function Booth() {
  const { t, p, d, lang } = useI18n();
  const cv = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const still = useRef<{ src: CanvasImageSource; w: number; h: number } | null>(null);
  const [ver, setVer] = useState(0);
  const [live, setLive] = useState(false);
  const [sample, setSample] = useState(true);
  const [frame, setFrame] = useState(0);
  const [badge, setBadge] = useState(0);
  const [tag, setTag] = useState(0);
  const [sticker, setSticker] = useState(STICKERS[0]);
  const [stickers, setStickers] = useState<{ e: string; x: number; y: number }[]>([]);
  const [overlay, setOverlay] = useState<HTMLCanvasElement | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const canShare = useMemo(canShareFiles, []);

  // the couple's photo is the example until a guest uses their own
  useEffect(() => {
    const img = new Image();
    img.onload = () => { if (!still.current) { still.current = { src: img, w: img.naturalWidth, h: img.naturalHeight }; setVer((v) => v + 1); } };
    img.src = photo("couple-portrait");
  }, []);

  // rebuild the frame when the options or language change (again once fonts are ready)
  useEffect(() => {
    let alive = true;
    const make = () => buildOverlay(FRAMES[frame], lang, `${t("groom")} ♥ ${t("bride")}`, t("heroDate"), HASHTAGS[tag], badge >= 0 ? p(BADGES[badge]) : null);
    setOverlay(make());
    fontsFor(lang, t("groom") + t("bride") + t("heroDate")).then(() => { if (alive) setOverlay(make()); });
    return () => { alive = false; };
  }, [frame, badge, tag, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // draw (continuously while the camera is live)
  useEffect(() => {
    const c = cv.current; if (!c) return;
    const g = c.getContext("2d")!;
    let raf = 0;
    const render = () => {
      g.clearRect(0, 0, W, H);
      const v = video.current;
      if (live && v && v.videoWidth) drawCover(g, v, v.videoWidth, v.videoHeight, true);
      else if (still.current) drawCover(g, still.current.src, still.current.w, still.current.h, false);
      if (overlay) g.drawImage(overlay, 0, 0);
      g.textAlign = "center"; g.textBaseline = "middle"; g.font = `120px ${EMOJI_FONT}`;
      for (const s of stickers) g.fillText(s.e, s.x, s.y);
      if (live) raf = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(raf);
  }, [live, overlay, stickers, ver]);

  const stopCam = () => { stream.current?.getTracks().forEach((tr) => tr.stop()); stream.current = null; setLive(false); };
  useEffect(() => () => { stream.current?.getTracks().forEach((tr) => tr.stop()); }, []);

  const openCam = async () => {
    setErr(null);
    if (!navigator.mediaDevices?.getUserMedia) { setErr(t("camError")); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      stream.current = s;
      const v = video.current!;
      v.srcObject = s; await v.play();
      setLive(true); setSample(false); setStickers([]);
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
    const r = cv.current?.getBoundingClientRect();
    if (r) burst(r.left + r.width / 2, r.top + r.height / 3, 70);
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
    img.onload = () => {
      stopCam();
      still.current = { src: img, w: img.naturalWidth, h: img.naturalHeight };
      setSample(false); setStickers([]); setVer((v) => v + 1);
    };
    img.src = URL.createObjectURL(f);
  };

  const place = (e: RPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    setStickers((s) => [...s.slice(-24), { e: sticker, x, y }]);
    try { pop(); } catch { /* audio blocked */ }
  };

  const file = `chirag-aashvika-photo-booth.jpg`;
  const doDownload = async () => { const b = cv.current && (await canvasToBlob(cv.current)); if (b) downloadBlob(b, file); };
  const doShare = async () => { const b = cv.current && (await canvasToBlob(cv.current)); if (b) await shareBlob(b, file, `${HASHTAGS[tag]} · Chirag ♥ Aashvika`); };

  const spinTag = () => {
    let n = 0;
    const iv = setInterval(() => {
      setTag((cur) => { let nx = Math.floor(Math.random() * HASHTAGS.length); if (nx === cur) nx = (nx + 1) % HASHTAGS.length; return nx; });
      if (++n > 9) clearInterval(iv);
    }, 80);
  };
  const copyTag = async () => {
    try { await navigator.clipboard.writeText(HASHTAGS[tag]); setNote(t("copied")); } catch { setNote(t("copyFail")); }
    setTimeout(() => setNote(null), 1800);
  };

  const chip = (active: boolean) =>
    `cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${active ? "border-maroon bg-maroon text-white" : "border-fg/20 text-fg/80 hover:border-maroon"}`;

  return (
    <section id="booth" className="gutter mx-auto max-w-6xl py-24">
      <SectionHead kicker={t("boothKicker")} title={t("boothTitle")} />
      <div className="mt-12 grid items-start gap-10 md:grid-cols-[minmax(0,440px)_1fr]">
        {/* preview */}
        <div className="relative mx-auto w-full max-w-[440px]">
          <canvas ref={cv} width={W} height={H} onPointerDown={place} aria-label={t("boothTitle")}
            className="block w-full cursor-crosshair touch-manipulation rounded-[1.5rem] shadow-[0_30px_60px_-25px_rgba(0,0,0,.55)]" />
          <video ref={video} playsInline muted className="pointer-events-none absolute top-0 left-0 h-px w-px opacity-0" />
          {sample && <span className="absolute top-4 right-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white">{t("sample")}</span>}
          <AnimatePresence>
            {count !== null && (
              <motion.div key={count} initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
                className="font-latin pointer-events-none absolute inset-0 grid place-items-center text-[8rem] font-bold text-white drop-shadow-[0_6px_24px_rgba(0,0,0,.6)]">
                {d(count)}
              </motion.div>
            )}
          </AnimatePresence>
          {flash && <div className="pointer-events-none absolute inset-0 rounded-[1.5rem] bg-white" />}
        </div>

        {/* controls */}
        <div className="grid min-w-0 content-start gap-6">
          <div className="flex flex-wrap gap-3">
            {live ? (
              <>
                <motion.button type="button" onClick={snap} whileTap={{ scale: 0.92 }} className="btn-gold cursor-pointer rounded-full px-8 py-3 text-lg font-bold shadow-lg">📸 {t("snap")}</motion.button>
                <button type="button" onClick={stopCam} className="cursor-pointer rounded-full border border-fg/25 px-5 py-3 font-semibold">{t("camClose")}</button>
              </>
            ) : (
              <>
                <motion.button type="button" onClick={openCam} whileTap={{ scale: 0.95 }} className="cursor-pointer rounded-full bg-maroon px-6 py-3 font-bold text-white shadow-lg">📷 {t("camOpen")}</motion.button>
                <label className="cursor-pointer rounded-full border border-fg/25 px-5 py-3 font-semibold hover:border-maroon">
                  🖼️ {t("upload")}
                  <input type="file" accept="image/*" className="sr-only" onChange={onFile} />
                </label>
              </>
            )}
          </div>
          {err && <p className="rounded-2xl bg-rani/10 px-4 py-2 text-sm font-semibold text-maroon">{err}</p>}

          <div>
            <p className="mb-2 text-sm font-semibold text-fg/70">{t("frameLabel")}</p>
            <div className="flex flex-wrap gap-2">
              {FRAMES.map((f, i) => (
                <button key={i} type="button" onClick={() => setFrame(i)} aria-pressed={frame === i} className={chip(frame === i) + " flex items-center gap-2"}>
                  <span className="h-4 w-4 rounded-full ring-2 ring-white" style={{ background: f.swatch }} />{p(FRAME_NAMES[i])}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-fg/70">{t("badgeLabel")}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setBadge(-1)} aria-pressed={badge === -1} className={chip(badge === -1)}>{t("noBadge")}</button>
              {BADGES.map((b, i) => <button key={b[2]} type="button" onClick={() => setBadge(i)} aria-pressed={badge === i} className={chip(badge === i)}>{p(b)}</button>)}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-fg/70">{t("stickerLabel")} <span className="font-normal">· {t("stickerHint")}</span></p>
            <div className="flex flex-wrap items-center gap-1.5">
              {STICKERS.map((s) => (
                <motion.button key={s} type="button" whileHover={{ scale: 1.2, rotate: -8 }} whileTap={{ scale: 0.9 }} onClick={() => setSticker(s)} aria-pressed={sticker === s}
                  className={`grid h-11 w-11 cursor-pointer place-items-center rounded-xl text-2xl transition ${sticker === s ? "bg-maroon/15 ring-2 ring-maroon" : "hover:bg-fg/5"}`}>{s}</motion.button>
              ))}
              <button type="button" onClick={() => setStickers((s) => s.slice(0, -1))} disabled={!stickers.length}
                className="ml-1 cursor-pointer rounded-full border border-fg/20 px-3 py-1.5 text-sm font-semibold disabled:opacity-40">↶ {t("undo")}</button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <motion.button type="button" onClick={doDownload} whileTap={{ scale: 0.95 }} className="btn-gold cursor-pointer rounded-full px-6 py-3 font-bold shadow">⬇️ {t("download")}</motion.button>
            {canShare && <motion.button type="button" onClick={doShare} whileTap={{ scale: 0.95 }} className="cursor-pointer rounded-full bg-[#1f8f4e] px-6 py-3 font-bold text-white shadow">📤 {t("share")}</motion.button>}
          </div>

          {/* hashtag machine */}
          <div className="rounded-3xl bg-fg/[.05] p-5 ring-1 ring-gold/30">
            <p className="text-sm font-semibold text-fg/70">#️⃣ {t("hashTitle")}</p>
            <div className="mt-2 h-10 overflow-hidden">
              <AnimatePresence mode="popLayout">
                <motion.p key={tag} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }}
                  className="font-latin text-2xl font-semibold break-all text-maroon sm:text-3xl">{HASHTAGS[tag]}</motion.p>
              </AnimatePresence>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" onClick={spinTag} className="cursor-pointer rounded-full bg-maroon px-4 py-2 text-sm font-bold text-white">🎰 {t("hashNew")}</button>
              <button type="button" onClick={copyTag} className="cursor-pointer rounded-full border border-fg/25 px-4 py-2 text-sm font-semibold">{t("copy")}</button>
              {note && <span className="text-sm font-semibold text-maroon">{note}</span>}
            </div>
          </div>
          <p className="text-sm text-fg/60">🔒 {t("boothPrivacy")}</p>
        </div>
      </div>
    </section>
  );
}
