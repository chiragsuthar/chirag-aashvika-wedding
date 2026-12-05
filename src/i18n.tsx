import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { IX, T, toDigits, type Lang, type Tri } from "./data";
import { C } from "./copy";

const DICT = { ...T, ...C };
export type Key = keyof typeof DICT;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: Key) => string;
  p: (tri: Tri) => string;
  d: (v: string | number) => string;
};
const I18n = createContext<Ctx | null>(null);

function initialLang(): Lang {
  try {
    const s = localStorage.getItem("ca-lang");
    if (s === "gu" || s === "hi" || s === "en") return s;
  } catch { /* storage blocked */ }
  return "gu";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem("ca-lang", lang); } catch { /* ignore */ }
  }, [lang]);

  // Cross-fade the whole page between languages with the View Transitions API
  const setLang = useCallback((l: Lang) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      doc.startViewTransition(() => flushSync(() => setLangState(l)));
    } else setLangState(l);
  }, []);

  const value: Ctx = {
    lang,
    setLang,
    t: (k) => DICT[k][IX[lang]],
    p: (tri) => tri[IX[lang]],
    d: (v) => toDigits(v, lang),
  };
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export function useI18n() {
  const c = useContext(I18n);
  if (!c) throw new Error("useI18n outside provider");
  return c;
}
