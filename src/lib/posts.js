// src/lib/posts.js
//
// Data layer for the blog. Pages and components only ever talk to the
// functions in this file, never to a database or the filesystem directly.
//
// Phase 2: the primary source is Supabase (published posts only). If the
// Supabase request fails, is unconfigured, or returns no posts, every
// function falls back to the markdown files in content/, so the site can
// never render empty (this also covers the free plan pausing). Returned
// post objects keep the design-phase shape, plus two additions: `id`
// (the Supabase uuid, or null for markdown posts) and `viewCount`.

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getSupabase } from "./supabase";

const postsDirectory = path.join(process.cwd(), "content");

/** Remove markdown syntax characters so excerpts render as plain text. */
export function stripMarkdown(text = "") {
  return String(text)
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

/** Extract h2/h3 headings (outside code fences) for the table of contents. */
export function extractHeadings(markdown = "") {
  const headings = [];
  let inFence = false;
  for (const line of String(markdown).split("\n")) {
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      const text = stripMarkdown(match[2]);
      headings.push({ level: match[1].length, text, id: slugifyHeading(text) });
    }
  }
  return headings;
}

function estimateReadingTime(content = "", lang = "en") {
  const plain = stripMarkdown(content.replace(/[#>*\-]/g, " "));
  // Burmese phrases are space separated too, but characters carry more
  // meaning per token, so count characters there instead.
  const units = lang === "my" ? plain.length / 5 : plain.split(/\s+/).filter(Boolean).length;
  const perMinute = lang === "my" ? 900 : 200;
  return Math.max(1, Math.round(units / perMinute));
}

function normalizeDate(value) {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toISOString().slice(0, 10);
}

const byNewest = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);

// ---------------------------------------------------------------------------
// Markdown source (fallback)
// ---------------------------------------------------------------------------

function readPostFile(fileName) {
  const slug = fileName.replace(/\.md$/, "");
  const fileContents = fs.readFileSync(path.join(postsDirectory, fileName), "utf8");
  const { data, content } = matter(fileContents);
  const lang = data.lang === "my" ? "my" : "en";
  return {
    id: null,
    slug,
    title: data.title || slug,
    date: normalizeDate(data.date),
    summary: data.summary || "",
    excerpt: stripMarkdown(data.summary || ""),
    tags: Array.isArray(data.tags) ? data.tags : [],
    lang,
    translation: data.translation ? String(data.translation).replace(/\.md$/, "") : null,
    readingTime: estimateReadingTime(content, lang),
    viewCount: 0,
    content,
  };
}

function listPostFiles() {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs.readdirSync(postsDirectory).filter((name) => name.endsWith(".md"));
}

function getMarkdownPosts() {
  return listPostFiles().map(readPostFile).sort(byNewest);
}

// ---------------------------------------------------------------------------
// Supabase source (primary)
// ---------------------------------------------------------------------------

function mapRow(row) {
  const lang = row.lang === "my" ? "my" : "en";
  const content = row.content || "";
  return {
    id: row.id,
    slug: row.slug,
    title: row.title || row.slug,
    date: normalizeDate(row.published_at || row.created_at),
    summary: row.summary || "",
    excerpt: stripMarkdown(row.summary || ""),
    tags: Array.isArray(row.tags) ? row.tags : [],
    lang,
    translation: row.translation_slug || null,
    readingTime: estimateReadingTime(content, lang),
    viewCount: row.view_count ?? 0,
    content,
  };
}

async function getSupabasePosts() {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("posts")
      .select("id, slug, lang, translation_slug, title, summary, content, tags, published_at, created_at, view_count")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data.map(mapRow).sort(byNewest);
  } catch {
    return null;
  }
}

/** Every post (with body), from Supabase when possible, else markdown. */
async function fetchAllPosts() {
  const fromSupabase = await getSupabasePosts();
  if (fromSupabase) return fromSupabase;
  return getMarkdownPosts();
}

// ---------------------------------------------------------------------------
// Public API (async since Phase 2; shapes unchanged plus id/viewCount)
// ---------------------------------------------------------------------------

/** All posts (both languages), newest first. Content body is omitted. */
export async function getAllPosts() {
  const posts = await fetchAllPosts();
  return posts.map(({ content, ...meta }) => meta);
}

/** One post including its markdown body and table of contents. */
export async function getPostBySlug(slug) {
  const posts = await fetchAllPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;
  return { ...post, headings: extractHeadings(post.content) };
}

/** Posts sharing tags with the given post, same language preferred. */
export async function getRelatedPosts(post, limit = 3) {
  if (!post) return [];
  const tags = new Set((post.tags || []).map((t) => t.toLowerCase()));
  const all = await getAllPosts();
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      post: p,
      shared: p.tags.filter((t) => tags.has(t.toLowerCase())).length,
      sameLang: p.lang === post.lang ? 1 : 0,
    }))
    .filter((entry) => entry.shared > 0)
    .sort((a, b) => b.sameLang - a.sameLang || b.shared - a.shared || byNewest(a.post, b.post))
    .slice(0, limit)
    .map((entry) => entry.post);
}

/** Previous (older) and next (newer) posts within the same language. */
export async function getAdjacentPosts(post) {
  if (!post) return { prev: null, next: null };
  const all = await getAllPosts();
  const siblings = all.filter((p) => p.lang === post.lang);
  const index = siblings.findIndex((p) => p.slug === post.slug);
  if (index === -1) return { prev: null, next: null };
  return {
    next: index > 0 ? siblings[index - 1] : null, // newer
    prev: index < siblings.length - 1 ? siblings[index + 1] : null, // older
  };
}

/** Every tag in use, with counts, most used first. */
export async function getAllTags() {
  const counts = new Map();
  for (const post of await getAllPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
