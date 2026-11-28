// src/lib/text.js — pure text helpers, safe in server and client code.

/** Remove markdown syntax characters so excerpts render as plain text. */
export function stripMarkdown(text = "") {
  return String(text)
    .replace(/<!--[\s\S]*?-->/g, "") // html comments
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images -> alt text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links -> link text
    .replace(/[*_~`#]+/g, "") // emphasis, code ticks, heading marks
    .replace(/\s+/g, " ")
    .trim();
}

/** Turn a heading into a stable anchor id (keeps Burmese letters). */
export function slugifyHeading(text = "") {
  return stripMarkdown(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}
