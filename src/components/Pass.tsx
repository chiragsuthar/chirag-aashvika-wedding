import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { fmtTime, type Lang, type TKey } from "../content";
import { useI18n } from "../i18n";
import { burst } from "../fx";
import { BODY, ball, canShareFiles, canvasToBlob, displayFont, downloadBlob, fontsFor, roundRect, shareBlob } from "../draw";

const W = 1200, H = 560, STUB = 860;

async function renderPass(lang: Lang, t: (k: TKey) => string, d: (v: string | number) => string, name: string, n: number) {
  await fontsFor(lang, name + t("airline") + t("pToVal"));
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const B = BODY[lang];

  // ticket body
  g.fillStyle = "#fffaf3"; roundRect(g, 0, 0, W, H, 36); g.fill();
  g.save(); roundRect(g, 0, 0, W, H, 36); g.clip();
  const hb = g.createLinearGradient(0, 0, W, 0); hb.addColorStop(0, "#7a1033"); hb.addColorStop(1, "#a3214f");
  g.fillStyle = hb; g.fillRect(0, 0, W, 112);
  for (let i = 0, x = 18; x < W; x += 34, i++) ball(g, x, 114, 10, i % 2 ? "#f5b942" : "#e86a1c");
  g.globalAlpha = 0.06; g.fillStyle = "#7a1033"; g.font = displayFont(lang, 220); g.textAlign = "right"; g.textBaseline = "alphabetic";
  g.fillText("♥", STUB - 30, H - 40);
  g.restore();

  // tear-off notches and perforation
  for (const y of [0, H]) {
    g.save(); g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(STUB, y, 28, 0, Math.PI * 2); g.fill(); g.restore();
  }
  g.setLineDash([10, 10]); g.strokeStyle = "#d9b98a"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(STUB, 140); g.lineTo(STUB, H - 40); g.stroke(); g.setLineDash([]);

  // header
  g.textBaseline = "middle"; g.fillStyle = "#f3d488";
  g.textAlign = "left"; g.font = `700 34px ${B}`; g.fillText(`✈  ${t("airline")}`, 40, 56);
  g.textAlign = "right"; g.font = `700 22px ${B}`; g.fillText(t("boarding"), STUB - 40, 56);
  g.textAlign = "center"; g.font = `700 26px ${B}`; g.fillText("CA 2401", (STUB + W) / 2, 56);

  const label = (s: string, x: number, y: number) => {
    g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = "#a07a86"; g.font = `600 17px ${B}`; g.fillText(s, x, y);
  };
  const value = (s: string, x: number, y: number, px: number, max: number) => {
    g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = "#3d0f1f"; g.font = `700 ${px}px ${B}`; g.fillText(s, x, y, max);
  };

  label(t("pPassenger"), 40, 162);
  g.textAlign = "left"; g.fillStyle = "#7a1033"; g.font = displayFont(lang, 50); g.fillText(name, 40, 222, STUB - 80);

  label(t("pFrom"), 40, 272); value(t("pFromVal"), 40, 310, 28, 290);
  g.fillStyle = "#d4a24c"; g.font = `700 34px ${B}`; g.textAlign = "left"; g.fillText("✈", 350, 306);
  label(t("pTo"), 410, 272); value(t("pToVal"), 410, 310, 28, STUB - 450);

  const row1: [string, string][] = [[t("pDate"), t("pDateVal")], [t("pBoarding"), fmtTime(18, 30, lang)], [t("pFlight"), "CA 2401"], [t("pPax"), d(n)]];
  const x1 = [40, 250, 480, 660];
  row1.forEach(([l, v], i) => { label(l, x1[i], 368); value(v, x1[i], 402, 24, (x1[i + 1] ?? STUB - 20) - x1[i] - 18); });
  const row2: [string, string][] = [[t("pSeat"), t("pSeatVal")], [t("pMeal"), t("pMealVal")], [t("pBag"), t("pBagVal")]];
  const x2 = [40, 330, 560];
  row2.forEach(([l, v], i) => { label(l, x2[i], 452); value(v, x2[i], 486, 22, (x2[i + 1] ?? STUB - 20) - x2[i] - 18); });
  g.fillStyle = "#a8285c"; g.font = `600 20px ${B}`; g.textAlign = "left"; g.fillText(t("pNote"), 40, 532, STUB - 80);

  // stub
  const sx = STUB + 32, sw = W - STUB - 64;
  label(t("pPassenger"), sx, 162); value(name, sx, 196, 24, sw);
  label(t("pClass"), sx, 240); value(t("pClassVal"), sx, 272, 20, sw);
  label(t("pGate"), sx, 316); value(t("pGateVal"), sx, 350, 24, sw);
  let h = 0;
  for (const ch of name + "CA2401") h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  let x = sx; g.fillStyle = "#3d0f1f";
  while (x < sx + sw) {
    h = (h * 1103515245 + 12345) >>> 0;
    const w = 2 + (h % 4);
    if ((h >>> 3) % 3) g.fillRect(x, 392, Math.min(w, sx + sw - x), 92);
    x += w + 2 + ((h >>> 5) % 3);
  }
  g.textAlign = "center"; g.fillStyle = "#7a4a58"; g.font = `600 16px ${B}`; g.fillText("CA2401 · 24·01·2027", sx + sw / 2, 512);
  return c;
}

export function BoardingPass({ name, n }: { name: string; n: number }) {
  const { t, d, lang } = useI18n();
  const [blob, setBlob] = useState<Blob | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const canShare = useMemo(canShareFiles, []);

  const make = async (e: MouseEvent) => {
    if (!name.trim()) { setMsg(t("passNeedName")); document.getElementById("rsvp-name")?.focus(); return; }
    setMsg(null); setBusy(true);
    const { clientX, clientY } = e;
    const c = await renderPass(lang, t, d, name.trim(), n);
    setBlob(await canvasToBlob(c, "image/png"));
    setBusy(false);
    burst(clientX, clientY, 70);
  };
  const fileName = "shaadi-boarding-pass.png";

  return (
    <div className="mt-2 grid gap-3 rounded-3xl bg-white/70 p-4 ring-1 ring-gold/30">
      <p className="text-sm font-semibold text-ink-2">{t("passHeading")}</p>
      <motion.button type="button" onClick={make} disabled={busy} whileTap={{ scale: 0.96 }}
        className="btn-gold cursor-pointer justify-self-start rounded-full px-5 py-2.5 font-bold shadow disabled:opacity-60">{t("passBtn")}</motion.button>
      {msg && <p className="text-sm font-semibold text-maroon">{msg}</p>}
      <AnimatePresence>
        {url && (
          <motion.div initial={{ opacity: 0, y: 20, rotate: -3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} className="grid gap-3">
            <img src={url} alt={t("passHeading")} className="w-full rounded-2xl shadow-lg" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => blob && downloadBlob(blob, fileName)} className="cursor-pointer rounded-full bg-maroon px-4 py-2 text-sm font-bold text-white">⬇️ {t("download")}</button>
              {canShare && <button type="button" onClick={() => blob && shareBlob(blob, fileName, "Chirag ♥ Aashvika · 24.01.2027")} className="cursor-pointer rounded-full bg-[#1f8f4e] px-4 py-2 text-sm font-bold text-white">📤 {t("share")}</button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
