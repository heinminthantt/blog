// src/lib/posts.js
//
// Data layer for the blog. Pages and components only ever talk to the
// functions in this file, never to a database or the filesystem directly.
//
// Content model (bilingual, single post): ONE post holds both language
// versions. English lives in title/summary/content, Burmese in
// title_my/summary_my/content_my. A version counts as available when
// its content is non-empty; a post may have only one language.
//
// Returned post shape:
//   {
//     id,            // Supabase uuid, or null for markdown posts
//     slug, date, categories, tags, viewCount,
//     hasEn, hasMy, defaultLang,   // defaultLang: 'en' if available, else 'my'
//     versions: {
//       en: { title, summary, excerpt, readingTime, content?, headings? } | null,
//       my: { ... } | null,
//     },
//   }
// Listings (getAllPosts) omit `content` and `headings`; getPostBySlug
// includes them.
//
// Primary source is Supabase (published posts only). If the Supabase
// request fails, is unconfigured, or returns no posts, every function
// falls back to the markdown files in content/, so the site can never
// render empty (this also covers the free plan pausing, and the window
// between this code shipping and the bilingual migration being run).
//
// Categories and tags are two separate slug lists on every post. The
// display names for both live in database registries (public.categories
// and public.tags, managed from /admin); posts only store slugs.
//
// Markdown convention: one file per post. Frontmatter carries title /
// summary (English) and title_my / summary_my, plus optional
// "categories:" and "tags:" slug lists (YAML array or comma string).
// The body is the English text; everything after a line containing
// only <!-- my --> is the Burmese body. HTML comments are stripped
// before rendering.

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getSupabase } from "./supabase";
import { stripMarkdown, slugifyHeading } from "./text";

export { stripMarkdown, slugifyHeading };

const postsDirectory = path.join(process.cwd(), "content");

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

/** Build one language version, or null when its content is empty. */
function makeVersion({ title, summary, content }, lang) {
  const body = String(content || "").replace(/<!--[\s\S]*?-->/g, "").trim();
  if (!body) return null;
  return {
    title: title || "",
    summary: summary || "",
    excerpt: stripMarkdown(summary || ""),
    readingTime: estimateReadingTime(body, lang),
    content: body,
  };
}

/** Frontmatter slug lists arrive as a YAML array or a comma string. */
function slugList(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string") return value.split(",").map((v) => v.trim()).filter(Boolean);
  return [];
}

function assemblePost({ id, slug, date, categories, tags, viewCount, en, my }) {
  const versions = { en, my };
  return {
    id: id ?? null,
    slug,
    date,
    categories: Array.isArray(categories) ? categories : [],
    tags: Array.isArray(tags) ? tags : [],
    viewCount: viewCount ?? 0,
    hasEn: Boolean(en),
    hasMy: Boolean(my),
    defaultLang: en ? "en" : "my",
    versions,
  };
}

// ---------------------------------------------------------------------------
// Markdown source (fallback)
// ---------------------------------------------------------------------------

function readPostFile(fileName) {
  const slug = fileName.replace(/\.md$/, "");
  const fileContents = fs.readFileSync(path.join(postsDirectory, fileName), "utf8");
  const { data, content } = matter(fileContents);
  const parts = content.split(/^\s*<!--\s*my\s*-->\s*$/m);
  const enBody = parts[0] || "";
  const myBody = parts.length > 1 ? parts.slice(1).join("\n") : "";
  return assemblePost({
    id: null,
    slug,
    date: normalizeDate(data.date),
    categories: slugList(data.categories),
    tags: slugList(data.tags),
    viewCount: 0,
    en: makeVersion({ title: data.title || slug, summary: data.summary || "", content: enBody }, "en"),
    my: makeVersion({ title: data.title_my || "", summary: data.summary_my || "", content: myBody }, "my"),
  });
}

function listPostFiles() {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs.readdirSync(postsDirectory).filter((name) => name.endsWith(".md"));
}

function getMarkdownPosts() {
  return listPostFiles()
    .map(readPostFile)
    .filter((p) => p.hasEn || p.hasMy)
    .sort(byNewest);
}

// ---------------------------------------------------------------------------
// Supabase source (primary)
// ---------------------------------------------------------------------------

function mapRow(row) {
  return assemblePost({
    id: row.id,
    slug: row.slug,
    date: normalizeDate(row.published_at || row.created_at),
    categories: row.categories,
    tags: row.tags,
    viewCount: row.view_count ?? 0,
    en: makeVersion({ title: row.title || row.slug, summary: row.summary || "", content: row.content || "" }, "en"),
    my: makeVersion({ title: row.title_my || "", summary: row.summary_my || "", content: row.content_my || "" }, "my"),
  });
}

async function getSupabasePosts() {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("posts")
      .select("id, slug, title, summary, content, title_my, summary_my, content_my, categories, tags, published_at, created_at, view_count")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error || !data || data.length === 0) return null;
    const posts = data.map(mapRow).filter((p) => p.hasEn || p.hasMy);
    return posts.length > 0 ? posts.sort(byNewest) : null;
  } catch {
    return null;
  }
}

/** Every post (with bodies), from Supabase when possible, else markdown. */
async function fetchAllPosts() {
  const fromSupabase = await getSupabasePosts();
  if (fromSupabase) return fromSupabase;
  return getMarkdownPosts();
}

function stripBodies(post) {
  const versions = {};
  for (const lang of ["en", "my"]) {
    const v = post.versions[lang];
    versions[lang] = v ? { title: v.title, summary: v.summary, excerpt: v.excerpt, readingTime: v.readingTime } : null;
  }
  return { ...post, versions };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** All posts, newest first. Bodies are omitted (excerpts kept). */
export async function getAllPosts() {
  const posts = await fetchAllPosts();
  return posts.map(stripBodies);
}

/** One post including both language bodies and their tables of contents. */
export async function getPostBySlug(slug) {
  const posts = await fetchAllPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;
  const versions = {};
  for (const lang of ["en", "my"]) {
    const v = post.versions[lang];
    versions[lang] = v ? { ...v, headings: extractHeadings(v.content) } : null;
  }
  return { ...post, versions };
}

/** The version a listing should show by default (English, else Burmese). */
export function defaultVersion(post) {
  if (!post) return null;
  return post.versions[post.defaultLang];
}

/** Posts sharing categories with the given post. */
export async function getRelatedPosts(post, limit = 3) {
  if (!post) return [];
  const cats = new Set((post.categories || []).map((t) => t.toLowerCase()));
  const all = await getAllPosts();
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      post: p,
      shared: p.categories.filter((t) => cats.has(t.toLowerCase())).length,
    }))
    .filter((entry) => entry.shared > 0)
    .sort((a, b) => b.shared - a.shared || byNewest(a.post, b.post))
    .slice(0, limit)
    .map((entry) => entry.post);
}

/** Previous (older) and next (newer) posts. */
export async function getAdjacentPosts(post) {
  if (!post) return { prev: null, next: null };
  const all = await getAllPosts();
  const index = all.findIndex((p) => p.slug === post.slug);
  if (index === -1) return { prev: null, next: null };
  return {
    next: index > 0 ? all[index - 1] : null, // newer
    prev: index < all.length - 1 ? all[index + 1] : null, // older
  };
}

/** Slug usage counts over one post field ("categories" or "tags"). */
async function countBySlug(field) {
  const counts = new Map();
  for (const post of await getAllPosts()) {
    for (const slug of post[field] || []) {
      counts.set(slug, (counts.get(slug) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
}

/** Every category slug in use, with counts, most used first. */
export async function getAllCategories() {
  return countBySlug("categories");
}

/** Every tag slug in use, with counts, most used first. */
export async function getAllTags() {
  return countBySlug("tags");
}

/**
 * One slug registry (public.categories or public.tags): every managed
 * entry as { slug, name_en, name_my }, ordered by English name. Posts
 * reference entries by slug; the registry is where display names live.
 * Falls back to deriving the list from the slugs posts actually use
 * (English name = the capitalized slug, no Burmese name) when the
 * table cannot be read or is still empty.
 */
async function getRegistry(table, usedCounts) {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select("slug, name_en, name_my")
        .order("name_en", { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          slug: row.slug,
          name_en: row.name_en || row.slug,
          name_my: row.name_my || "",
        }));
      }
    } catch {
      /* fall through to the derived list */
    }
  }
  return usedCounts
    .map(({ slug }) => ({
      slug,
      name_en: slug.charAt(0).toUpperCase() + slug.slice(1),
      name_my: "",
    }))
    .sort((a, b) => a.name_en.localeCompare(b.name_en));
}

/** The category registry (public.categories). */
export async function getCategories() {
  return getRegistry("categories", await getAllCategories());
}

/** The tag registry (public.tags). */
export async function getTags() {
  return getRegistry("tags", await getAllTags());
}
