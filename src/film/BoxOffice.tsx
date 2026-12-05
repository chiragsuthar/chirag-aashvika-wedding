import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useMemo, useState, type MouseEvent } from "react";
import { BLESSINGS, NO_LINES, PHONE_WA, fmtTime, rsvpMessage, type Lang } from "../data";
import { RESERVED } from "../copy";
import { useI18n, type Key } from "../i18n";
import { burst, pop, shower, vibrate } from "../fx";
import { BODY, canShareFiles, canvasToBlob, displayFont, downloadBlob, fontsFor, roundRect, shareBlob } from "../draw";
import { Bulbs, Heading, copyText, useToast } from "./ui";

const ROWS = ["A", "B", "C", "D", "E", "F"], COLS = 10;
const seatSort = (a: string, b: string) => (a[0] === b[0] ? Number(a.slice(1)) - Number(b.slice(1)) : a.localeCompare(b));

const TW = 1200, TH = 500, STUB = 880, INK = "#1a0a26";
async function renderTicket(lang: Lang, t: (k: Key) => string, d: (v: string | number) => string, name: string, seats: string[]) {
  await fontsFor(lang, name + t("shubh") + t("tScreenVal"));
  const c = document.createElement("canvas"); c.width = TW; c.height = TH;
  const g = c.getContext("2d")!, B = BODY[lang], n = seats.length;
  g.fillStyle = "#fff6e0"; roundRect(g, 0, 0, TW, TH, 30); g.fill();
  g.save(); roundRect(g, 0, 0, TW, TH, 30); g.clip();
  g.fillStyle = "#ff2e88"; g.fillRect(0, 0, STUB, 118);
  g.fillStyle = "rgba(255,255,255,.14)";
  for (let y = 6, row = 0; y < 118; y += 12, row++) for (let x = row % 2 ? 6 : 0; x < STUB; x += 12) { g.beginPath(); g.arc(x, y, 2, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#ffd23f"; g.fillRect(STUB, 0, TW - STUB, TH);
  g.restore();
  g.lineWidth = 6; g.strokeStyle = INK; roundRect(g, 3, 3, TW - 6, TH - 6, 28); g.stroke();
  for (const y of [0, TH]) { g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(STUB, y, 26, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.setLineDash([10, 10]); g.lineWidth = 3; g.beginPath(); g.moveTo(STUB, 34); g.lineTo(STUB, TH - 34); g.stroke(); g.setLineDash([]);

  g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#fff"; g.font = displayFont(lang, 46); g.fillText(`🎬 ${t("shubh")}`, 40, 62, 560);
  g.textAlign = "right"; g.font = `800 30px ${B}`; g.fillText(`${t("tAdmit")} ${d(n)}`, STUB - 36, 62);
  const label = (s: string, x: number, y: number) => { g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = "#8a6a78"; g.font = `800 18px ${B}`; g.fillText(s, x, y); };
  const value = (s: string, x: number, y: number, px: number, max: number) => { g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = INK; g.font = `800 ${px}px ${B}`; g.fillText(s, x, y, max); };
  label(t("tName"), 40, 166);
  g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = INK; g.font = displayFont(lang, 46); g.fillText(name, 40, 222, STUB - 80);
  label(t("tShow"), 40, 274); value(`${t("tShowVal")} · ${fmtTime(18, 30, lang)}`, 40, 310, 28, 420);
  label(t("tDate"), 490, 274); value(t("pDateVal"), 490, 310, 28, STUB - 530);
  label(t("tScreen"), 40, 362); value(t("tScreenVal"), 40, 398, 26, STUB - 80);
  label(t("tSeats"), 40, 448); value(seats.join(", "), 40, 482, 30, 380);
  g.textAlign = "right"; g.fillStyle = "#ff2e88"; g.font = `800 22px ${B}`; g.fillText(`★★★★★ ${t("rating")}`, STUB - 36, 448, 380);
  g.fillStyle = "#00857a"; g.font = `700 20px ${B}`; g.fillText(t("tFoot"), STUB - 36, 482, 400);

  const sx = STUB + 28, sw = TW - STUB - 56, mid = sx + sw / 2;
  g.fillStyle = INK; g.textAlign = "center";
  g.font = `800 20px ${B}`; g.fillText(t("tAdmit"), mid, 74, sw);
  g.font = displayFont(lang, 70); g.fillText(d(n), mid, 152);
  g.font = `800 18px ${B}`; g.fillText(t("tSeats"), mid, 200, sw);
  g.font = `800 24px ${B}`; g.fillText(seats.slice(0, 6).join(" ") + (seats.length > 6 ? "…" : ""), mid, 234, sw);
  let h = 0;
  for (const ch of name + seats.join("")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  let x = sx;
  while (x < sx + sw) { h = (h * 1103515245 + 12345) >>> 0; const w = 2 + (h % 4); if ((h >>> 3) % 3) g.fillRect(x, 290, Math.min(w, sx + sw - x), 110); x += w + 2 + ((h >>> 5) % 3); }
  g.font = `800 16px ${B}`; g.fillText("CA·2401 · 24·01·2027", mid, 440);
  return c;
}

function SeatMap({ seats, toggle, onReserved }: { seats: string[]; toggle: (id: string) => void; onReserved: (i: number) => void }) {
  const { t } = useI18n();
  const [shake, setShake] = useState<string | null>(null);
  return (
    <div className="rounded-3xl border-[3px] border-ink bg-night p-3 shadow-[6px_6px_0_var(--color-ink)] sm:p-6">
      <div className="mx-auto mb-6 w-4/5 rounded-b-[50%] border-b-[6px] border-yellow pb-2 text-center text-xs font-extrabold tracking-[.2em] text-yellow uppercase">🎬 {t("screenThisWay")}</div>
      <div className="grid gap-1.5">
        {ROWS.map((r) => (
          <div key={r} className="grid grid-cols-[14px_repeat(5,minmax(0,1fr))_6px_repeat(5,minmax(0,1fr))] items-center gap-[3px] sm:grid-cols-[18px_repeat(5,minmax(0,1fr))_16px_repeat(5,minmax(0,1fr))] sm:gap-1.5">
            <span className="text-xs font-bold text-paper/60">{r}</span>
            {Array.from({ length: COLS }, (_, i) => {
              const id = `${r}${i + 1}`, ri = RESERVED.findIndex((x) => x.seat === id), on = seats.includes(id);
              return (
                <Fragment key={id}>
                  {i === 5 && <span />}
                  <motion.button type="button" aria-label={id} aria-pressed={on} whileTap={{ scale: 0.85 }}
                    animate={shake === id ? { x: [0, -5, 5, -3, 0] } : { x: 0 }} transition={{ duration: 0.3 }}
                    onClick={() => { if (ri >= 0) { setShake(id); setTimeout(() => setShake(null), 320); onReserved(ri); } else toggle(id); }}
                    className={`grid aspect-[5/6] w-full max-w-9 cursor-pointer place-items-center justify-self-center rounded-t-lg rounded-b-sm border-2 text-[11px] font-bold ${
                      ri >= 0 ? "border-paper/30 bg-paper/15 text-sm" : on ? "border-ink bg-pink text-white" : "border-paper/50 bg-cream/90 text-ink/40 hover:bg-yellow"}`}>
                    {ri >= 0 ? RESERVED[ri].e : on ? "✓" : i + 1}
                  </motion.button>
                </Fragment>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-sm font-semibold text-paper/80">{t("seatHint")}</p>
    </div>
  );
}

export function BoxOffice() {
  const { t, p, d, lang } = useI18n();
  const toast = useToast();
  const [seats, setSeats] = useState<string[]>(["D5", "D6"]);
  const [name, setName] = useState("");
  const [yes, setYes] = useState(true);
  const [noTries, setNoTries] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [d1, setD1] = useState(true);
  const [d2, setD2] = useState(true);
  const [msg, setMsg] = useState("");
  const [ticket, setTicket] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const url = useMemo(() => (ticket ? URL.createObjectURL(ticket) : null), [ticket]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const canShare = useMemo(canShareFiles, []);
  const sorted = useMemo(() => [...seats].sort(seatSort), [seats]);
  const n = seats.length;
  let text = rsvpMessage(lang, name, Math.max(1, n), d1, d2, msg, yes);
  if (yes && n) text += `\n🎟️ ${t("tSeats")}: ${sorted.join(", ")}`;
  const wa = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(text)}`;
  const lastNo = noTries >= NO_LINES.length - 1;

  const toggle = (id: string) => {
    setSeats((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 12 ? s : [...s, id]));
    setTicket(null);
    try { pop(); } catch { /* audio blocked */ }
  };
  const dodge = () => { if (lastNo) return; setNoTries((v) => v + 1); setNoPos({ x: (Math.random() - 0.5) * 200, y: (Math.random() - 0.5) * 80 }); };
  const pickNo = (e: MouseEvent) => { if (!lastNo) { e.preventDefault(); dodge(); return; } setYes(false); setNoPos({ x: 0, y: 0 }); setTicket(null); };
  const pickYes = (e: MouseEvent) => { setYes(true); setNoTries(0); setNoPos({ x: 0, y: 0 }); burst(e.clientX, e.clientY, 80); };
  const print = async (e: MouseEvent) => {
    if (!name.trim()) { toast.show(t("passNeedName")); document.getElementById("bo-name")?.focus(); return; }
    if (!n) { toast.show(t("pickSeats")); return; }
    const { clientX, clientY } = e;
    setBusy(true);
    const c = await renderTicket(lang, t, d, name.trim(), sorted);
    setTicket(await canvasToBlob(c, "image/png"));
    setBusy(false); burst(clientX, clientY, 80); vibrate(30);
  };
  const file = "shubh-vivah-ticket.png";

  return (
    <section id="tickets" className="relative overflow-hidden bg-purple py-24">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0" />
      <div className="gutter relative mx-auto max-w-6xl">
        <Heading kicker={t("boKicker")} title={t("boTitle")} light />
        <motion.div initial={{ y: 50, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}
          className="relative mt-12 rounded-[30px] border-4 border-ink bg-pink p-2 shadow-[12px_12px_0_var(--color-ink)] sm:p-5">
          <Bulbs />
          <div className="relative grid gap-6 rounded-[22px] border-[3px] border-ink bg-paper p-3 sm:p-7 lg:grid-cols-[1fr_1fr]">
            <div className="grid min-w-0 content-start gap-5">
              <SeatMap seats={seats} toggle={toggle} onReserved={(i) => { toast.show(`${RESERVED[i].e} ${p(RESERVED[i].t)}`); vibrate(40); }} />
              <p className="text-center font-display text-xl">🎟️ {d(n)} {t("seatsChosen")}{n ? `: ${sorted.join(", ")}` : ""}</p>
              <AnimatePresence>
                {url && (
                  <motion.div initial={{ opacity: 0, y: 30, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: -1 }} exit={{ opacity: 0 }} className="grid gap-3">
                    <p className="font-display text-lg">{t("yourTicket")}</p>
                    <img src={url} alt={t("yourTicket")} className="w-full rounded-xl shadow-[6px_6px_0_var(--color-ink)]" />
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => ticket && downloadBlob(ticket, file)} className="btn btn-yellow btn-sm">⬇️ {t("download")}</button>
                      {canShare && <button type="button" onClick={() => ticket && shareBlob(ticket, file, `${t("shubh")} · 24·01·2027`)} className="btn btn-teal btn-sm">📤 {t("share")}</button>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <form className="grid min-w-0 content-start gap-5" onSubmit={(e) => e.preventDefault()}>
              <label className="grid gap-2 font-bold">{t("fName")}
                <input id="bo-name" className="field" value={name} onChange={(e) => { setName(e.target.value); setTicket(null); }} autoComplete="name" />
              </label>
              <div className="relative flex min-h-16 flex-wrap items-center gap-3">
                <motion.button type="button" onClick={pickYes} whileTap={{ scale: 0.95 }} className={`btn ${yes ? "btn-pink" : "btn-paper"}`}>✓ {t("yesBtn")}</motion.button>
                <motion.button type="button" onPointerEnter={(e) => e.pointerType === "mouse" && dodge()} onClick={pickNo}
                  animate={{ x: noPos.x, y: noPos.y, rotate: lastNo ? 0 : noTries * 7 }} transition={{ type: "spring", stiffness: 380, damping: 16 }}
                  className={`btn btn-sm ${!yes ? "btn-ink" : "btn-paper"}`}>{p(NO_LINES[Math.min(noTries, NO_LINES.length - 1)])}</motion.button>
              </div>
              {yes && (
                <div className="grid gap-2">
                  <span className="font-bold">{t("fDays")}</span>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="chip" aria-pressed={d1} onClick={() => setD1(!d1)}>{d1 ? "✓ " : ""}{t("day1Opt")}</button>
                    <button type="button" className="chip" aria-pressed={d2} onClick={() => setD2(!d2)}>{d2 ? "✓ " : ""}{t("day2Opt")}</button>
                  </div>
                </div>
              )}
              <label className="grid gap-2 font-bold">{t("fMsg")}
                <div className="flex flex-wrap gap-2">
                  {BLESSINGS.map((b) => <button key={b[2]} type="button" onClick={() => setMsg(p(b))} className="chip !text-xs !font-semibold">{p(b)}</button>)}
                </div>
                <textarea id="bo-msg" className="field min-h-24 font-normal" value={msg} onChange={(e) => setMsg(e.target.value)} />
              </label>
              {yes && <motion.button type="button" onClick={print} disabled={busy} whileTap={{ scale: 0.95 }} className="btn btn-yellow">{t("printTicket")}</motion.button>}
              <div className="grid gap-2 rounded-2xl border-[3px] border-ink bg-[#e7ded1] p-4">
                <p className="text-sm font-bold text-ink/70">{t("preview")}</p>
                <div className="rounded-2xl rounded-tl-sm bg-[#dcf8c6] p-3 text-[15px] whitespace-pre-wrap shadow">{text}</div>
                <div className="mt-1 flex flex-wrap gap-2">
                  <a href={wa} target="_blank" rel="noopener" onClick={() => shower(1500)} className="btn btn-sm bg-[#1f8f4e] text-white">💬 {t("sendWa")}</a>
                  <button type="button" onClick={async () => toast.show((await copyText(text)) ? t("copied") : t("copyFail"))} className="btn btn-paper btn-sm">{t("copyMsg")}</button>
                </div>
                <p className="text-xs text-ink/60">{t("waNote")}</p>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
      {toast.node}
    </section>
  );
}
