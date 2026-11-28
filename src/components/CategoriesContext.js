"use client";
import { createContext, useContext, useMemo } from "react";

// The category registry from the database (public.categories), fetched
// on the server in the root layout and handed down once. Components use
// it to show a category's display name instead of its raw slug. Slugs
// stay the identity everywhere (filtering, post tags); only the label
// a reader sees comes from here.
const CategoriesContext = createContext({ categories: [], bySlug: new Map() });

export function CategoriesProvider({ categories = [], children }) {
  const value = useMemo(() => {
    const bySlug = new Map();
    for (const cat of categories) {
      if (cat && cat.slug) bySlug.set(String(cat.slug).toLowerCase(), cat);
    }
    return { categories, bySlug };
  }, [categories]);
  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export function useCategories() {
  return useContext(CategoriesContext);
}

/**
 * Display label for a category slug in a reader's language: the Burmese
 * name when the reader reads Burmese and one is set, else the English
 * name. A slug that is not in the registry displays as-is.
 * Returns { label, isMy } so callers can set lang="my" for Burmese.
 */
export function categoryLabel(bySlug, slug, lang) {
  const cat = bySlug.get(String(slug).toLowerCase());
  if (!cat) return { label: String(slug), isMy: false };
  if (lang === "my" && cat.name_my) return { label: cat.name_my, isMy: true };
  return { label: cat.name_en || String(slug), isMy: false };
}
