"use client";
import { createContext, useContext, useEffect, useState } from "react";

// The reader's language preference ('en' | 'my'), remembered in
// localStorage. Server rendering always starts from 'en'; the stored
// choice applies right after mount.
const LangContext = createContext({ lang: "en", setLang: () => {} });

const STORAGE_KEY = "hein-blog-lang";

export function LangProvider({ children }) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "my" || stored === "en") setLangState(stored);
    } catch {
      /* keep the default */
    }
  }, []);

  const setLang = (next) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* preference just won't persist */
    }
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/**
 * Resolve which version of a post to show for a preferred language:
 * the preferred one when it exists, otherwise the available one.
 * Returns { version, lang } or null when the post has no versions.
 */
export function pickVersion(post, preferred) {
  if (!post) return null;
  if (post.versions[preferred]) return { version: post.versions[preferred], lang: preferred };
  const fallback = post.defaultLang;
  return post.versions[fallback] ? { version: post.versions[fallback], lang: fallback } : null;
}
