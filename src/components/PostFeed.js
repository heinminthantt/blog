"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";
import PostCard, { TagChip, VersionBadge, formatDate } from "./PostCard";
import SpaceScene from "./SpaceScene";
import Reveal from "./Reveal";
import { useLang, pickVersion } from "./LangContext";
import { useCategories, categoryLabel } from "./CategoriesContext";

function FeaturedCard({ post }) {
  const { lang } = useLang();
  const picked = pickVersion(post, lang);
  if (!picked) return null;
  const { version, lang: shownLang } = picked;
  return (
    <Link
      href={`/article/${post.slug}`}
      className="group mb-10 grid overflow-hidden rounded-[28px] border border-[#E2DDCE] bg-white shadow-[0_18px_44px_rgba(20,21,17,0.12)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_26px_56px_rgba(20,21,17,0.16)] md:grid-cols-[1.25fr_1fr]"
    >
      <div className="flex flex-col p-7 sm:p-9">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="rounded-full bg-[#C6F135] px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#111]">
            Latest post
          </span>
          <VersionBadge post={post} />
          <span className="font-mono text-[12px] uppercase tracking-wide text-[#7A7D6F]">{formatDate(post.date)}</span>
        </div>
        <h3 lang={shownLang === "my" ? "my" : undefined} className="text-[30px] font-extrabold leading-tight tracking-[-0.015em] text-[#111] sm:text-[36px]">
          {version.title}
        </h3>
        <p lang={shownLang === "my" ? "my" : undefined} className="mt-3 line-clamp-3 text-[15.5px] leading-relaxed text-[#55584E]">
          {version.excerpt}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          {post.categories.map((slug) => (
            <TagChip key={slug} tag={slug} />
          ))}
          <span className="ml-auto font-mono text-[12px] text-[#7A7D6F]">{version.readingTime} min read</span>
        </div>
      </div>
      <div className="relative min-h-[190px] overflow-hidden md:min-h-full">
        <SpaceScene className="absolute inset-0 h-full w-full" />
      </div>
    </Link>
  );
}

function matchesQuery(post, q) {
  if (post.categories.some((t) => t.toLowerCase().includes(q))) return true;
  if (post.tags.some((t) => t.toLowerCase().includes(q))) return true;
  return ["en", "my"].some((l) => {
    const v = post.versions[l];
    return v && (v.title.toLowerCase().includes(q) || v.excerpt.toLowerCase().includes(q));
  });
}

export default function PostFeed({ posts, filters, featuredPost = null }) {
  const { lang } = useLang();
  const { bySlug } = useCategories();
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState(null);
  const [sort, setSort] = useState("newest");

  const isFiltering = query.trim() !== "" || activeTag !== null || sort !== "newest";
  const showFeatured = featuredPost && !isFiltering;

  const visible = useMemo(() => {
    let result = [...posts];
    if (activeTag) result = result.filter((p) => p.categories.some((t) => t.toLowerCase() === activeTag.toLowerCase()));
    const q = query.trim().toLowerCase();
    if (q) result = result.filter((p) => matchesQuery(p, q));
    result.sort((a, b) => (sort === "newest" ? (a.date < b.date ? 1 : -1) : a.date > b.date ? 1 : -1));
    if (showFeatured) result = result.filter((p) => p.slug !== featuredPost.slug);
    return result;
  }, [posts, query, activeTag, sort, showFeatured, featuredPost]);

  const chipBase = "rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition";
  const chipOn = "bg-[#111] text-white shadow-[0_6px_16px_rgba(0,0,0,0.25)]";
  const chipOff = "border border-[#E2DDCE] bg-white text-[#55584E] hover:border-[#111] hover:text-[#111]";

  return (
    <div>
      {showFeatured && (
        <Reveal>
          <FeaturedCard post={featuredPost} />
        </Reveal>
      )}

      {/* Controls */}
      <div className="mb-8 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7A7D6F]" aria-hidden />
            <span className="sr-only">Search articles</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles or tags..."
              className="w-full rounded-full border border-[#E2DDCE] bg-white py-3 pl-11 pr-4 text-[14.5px] text-[#141511] shadow-[0_2px_8px_rgba(20,21,17,0.05)] outline-none transition placeholder:text-[#7A7D6F] focus:border-[#111]"
            />
          </label>
          <button
            type="button"
            onClick={() => setSort(sort === "newest" ? "oldest" : "newest")}
            className="flex items-center gap-2 rounded-full border border-[#E2DDCE] bg-white px-4 py-2.5 text-[12.5px] font-bold text-[#141511] transition hover:border-[#111]"
            aria-label={`Sort by ${sort === "newest" ? "oldest" : "newest"} first`}
          >
            {sort === "newest" ? <ArrowDownWideNarrow size={15} aria-hidden /> : <ArrowUpNarrowWide size={15} aria-hidden />}
            {sort === "newest" ? "Newest first" : "Oldest first"}
          </button>
        </div>

        {filters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setActiveTag(null)} aria-pressed={activeTag === null} className={`${chipBase} ${activeTag === null ? chipOn : chipOff}`}>
              All topics
            </button>
            {filters.map(({ slug, count }) => {
              const { label, isMy } = categoryLabel(bySlug, slug, lang);
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => setActiveTag(activeTag === slug ? null : slug)}
                  aria-pressed={activeTag === slug}
                  className={`${chipBase} ${activeTag === slug ? chipOn : chipOff}`}
                >
                  <span lang={isMy ? "my" : undefined}>{label}</span> <span className="opacity-60">{count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p className="mb-5 font-mono text-[12px] uppercase tracking-widest text-[#7A7D6F]" aria-live="polite">
        {visible.length} {visible.length === 1 ? "article" : "articles"}
        {showFeatured ? " + featured" : ""}
      </p>

      {visible.length === 0 ? (
        <div className="rounded-[24px] border-2 border-dashed border-[#D5CFBB] bg-[#FAF8F2] px-6 py-14 text-center">
          <p className="text-[17px] font-bold text-[#141511]">Nothing here yet</p>
          <p className="mx-auto mt-1.5 max-w-sm text-[14px] text-[#55584E]">Try a different search, or clear the filters to see every article.</p>
          <button
            type="button"
            onClick={() => { setQuery(""); setActiveTag(null); }}
            className="mt-5 rounded-full bg-[#111] px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#2a2a2a]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post, i) => (
            <Reveal key={post.slug} delay={Math.min(i * 0.06, 0.3)} className="h-full">
              <PostCard post={post} index={i} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
