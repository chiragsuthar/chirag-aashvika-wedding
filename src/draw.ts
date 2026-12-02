// Canvas helpers shared by the photo booth and the boarding pass.
import type { Lang } from "./content";

export const DISPLAY: Record<Lang, string> = {
  gu: '"Shrikhand", "Baloo Bhai 2", sans-serif',
  hi: '"Rozha One", "Baloo 2", serif',
  en: '"Fraunces", Georgia, serif',
};
export const BODY: Record<Lang, string> = {
  gu: '"Hind Vadodara", "Hind", sans-serif',
  hi: '"Hind", sans-serif',
  en: '"Manrope", system-ui, sans-serif',
};
export const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

export const displayFont = (l: Lang, px: number) => `${l === "en" ? "italic 600" : "400"} ${px}px ${DISPLAY[l]}`;
export const bodyFont = (l: Lang, px: number, weight = 600) => `${weight} ${px}px ${BODY[l]}`;

/** Make sure the web fonts are ready before drawing text on a canvas. */
export async function fontsFor(l: Lang, sample: string) {
  try {
    await Promise.all([
      document.fonts.load(displayFont(l, 40), sample),
      document.fonts.load(bodyFont(l, 20), sample),
      document.fonts.load(bodyFont(l, 20, 700), sample),
    ]);
  } catch { /* Font Loading API missing: draw with fallbacks */ }
}

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function diamond(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y);
  g.closePath(); g.fill();
}

/** A shaded marigold bead. */
export function ball(g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
  gr.addColorStop(0, "#fff3c4"); gr.addColorStop(0.35, c); gr.addColorStop(1, "#b4500f");
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}

function leaf(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.fillStyle = "#2f7a57";
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - s, y + s, x, y + s * 2); g.quadraticCurveTo(x + s, y + s, x, y); g.fill();
}

/** Marigold toran garland across the top of a canvas. */
export function drawToran(g: CanvasRenderingContext2D, w: number, y0: number) {
  const drops = 9;
  for (let i = 0; i < drops; i++) {
    const x = (i + 0.5) * (w / drops);
    for (let k = 0; k < 4; k++) ball(g, x, y0 + 40 + k * 25, 13 - k, k % 2 ? "#f5b942" : "#e86a1c");
    leaf(g, x, y0 + 40 + 4 * 25 - 6, 10);
  }
  for (let i = 0; i <= 44; i++) {
    const t = i / 44, x = t * w, y = y0 + Math.sin(t * Math.PI * drops) ** 2 * 30 - 8;
    ball(g, x, y, 17, i % 3 === 0 ? "#f5b942" : i % 3 === 1 ? "#f29d38" : "#e86a1c");
  }
}

export function canvasToBlob(c: HTMLCanvasElement, type = "image/jpeg", q = 0.92) {
  return new Promise<Blob | null>((res) => c.toBlob(res, type, q));
}

export function downloadBlob(b: Blob, name: string) {
  const url = URL.createObjectURL(b);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function canShareFiles() {
  try {
    return !!navigator.canShare && navigator.canShare({ files: [new File([new Blob(["x"])], "x.jpg", { type: "image/jpeg" })] });
  } catch { return false; }
}

export async function shareBlob(b: Blob, name: string, text: string) {
  try { await navigator.share({ files: [new File([b], name, { type: b.type })], text }); } catch { /* cancelled */ }
}
