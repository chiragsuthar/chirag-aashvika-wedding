import type { IconKey } from "../content";

export const art = (name: string) => `${import.meta.env.BASE_URL}art/${name}.webp`;

export function EventIcon({ k, color }: { k: IconKey; color: string }) {
  const img = (n: string) => <img src={art(n)} alt="" className="h-11 w-11 object-contain" />;
  const s = { width: 30, height: 30, fill: "none", stroke: color, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (k) {
    case "ganesh": return img("ganesh");
    case "dhol": return img("dhol");
    case "hands": return img("hands");
    case "gift": return <svg viewBox="0 0 24 24" {...s}><rect x="4" y="9" width="16" height="11" rx="1" /><path d="M3 7h18v2H3zM12 7v13M12 7c-2-4-6-3-5-1 .6 1 3 1 5 1Zm0 0c2-4 6-3 5-1-.6 1-3 1-5 1Z" /></svg>;
    case "haldi": return <svg viewBox="0 0 24 24" {...s}><path d="M5 13h14a7 7 0 0 1-14 0Z" fill="#f2d27a" /><path d="M4 13h16M9 9c0-2 3-2 3-4M14 9c0-1.5 2-1.5 2-3" /></svg>;
    case "food": return <svg viewBox="0 0 24 24" {...s}><circle cx="12" cy="13" r="7" /><circle cx="12" cy="13" r="3.5" /><path d="M3 4v6M5 4v6M3 7h2M21 4c-2 1-2 5 0 6v9" /></svg>;
    case "diya": return <svg viewBox="0 0 24 24" {...s}><path d="M12 3c2 3 2 5 0 7-2-2-2-4 0-7Z" fill="#f0b44a" /><path d="M3 14c3 4 15 4 18 0H3Z" /><path d="M8 19h8" /></svg>;
    case "horse": return <Horse className="h-9 w-9" color={color} />;
  }
}

export function Horse({ className = "", color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 50V38l-4-8 6-12 9-5 4 4 8 2 5 9-6 2-4-4v24" />
      <path d="M22 38h16" />
      <path d="M25 13l-3-6M30 15l1-6" />
      <path d="M20 22c3 4 8 5 12 3" stroke="#f2d27a" />
      <circle cx="20" cy="18" r="1.2" fill={color} />
      <path d="M38 50V40" />
    </svg>
  );
}
