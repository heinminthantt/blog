"use client";
import { createContext, useContext, useMemo } from "react";
import { categoryLabel } from "./CategoriesContext";

// The tag registry from the database (public.tags), fetched on the
// server in the root layout and handed down once. Tags are a separate
// registry from categories: posts carry both slug lists, and each list
// resolves its display names through its own table. The label logic is
// identical, so it is shared with CategoriesContext.
const TagsContext = createContext({ tags: [], bySlug: new Map() });

export function TagsProvider({ tags = [], children }) {
  const value = useMemo(() => {
    const bySlug = new Map();
    for (const tag of tags) {
      if (tag && tag.slug) bySlug.set(String(tag.slug).toLowerCase(), tag);
    }
    return { tags, bySlug };
  }, [tags]);
  return <TagsContext.Provider value={value}>{children}</TagsContext.Provider>;
}

export function useTags() {
  return useContext(TagsContext);
}

/** Same resolution rule as categories; see categoryLabel. */
export const tagLabel = categoryLabel;
