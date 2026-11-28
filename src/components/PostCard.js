"use client";
import Link from "next/link";
import { tagColor } from "@/lib/tagColors";
import { formatDate } from "@/lib/format";
import { useLang, pickVersion } from "./LangContext";
import { useCategories, categoryLabel } from "./CategoriesContext";
import { useTags, tagLabel } from "./TagsContext";

export { formatDate };

const TILTS = ["-1.2deg", "1deg", "-0.6deg", "1.4deg", "-1.4deg", "0.7deg"];

/** A category chip: shows the category's display name from the registry
 *  (Burmese name for Burmese readers when set), never the raw slug,
 *  unless the slug is not a registered category. */
export function TagChip({ tag }) {
  const { lang } = useLang();
  const { bySlug } = useCategories();
  const { label, isMy } = categoryLabel(bySlug, tag, lang);
  return (
    <span
      lang={isMy ? "my" : undefined}
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#111]"
      style={{ backgroundColor: tagColor(tag) }}
    >
      {label}
    </span>
  );
}

/** A tag pill: deliberately smaller and quieter than a category chip.
 *  Names resolve through the tags registry, same rule as categories. */
export function TagPill({ tag }) {
  const { lang } = useLang();
  const { bySlug } = useTags();
  const { label, isMy } = tagLabel(bySlug, tag, lang);
  return (
    <span
      lang={isMy ? "my" : undefined}
      className="inline-flex items-center gap-1 rounded-full border border-[#D5CFBB] bg-[#FAF8F2] px-2 py-0.5 text-[10.5px] font-semibold tracking-wide text-[#55584E]"
    >
      #{label}
    </span>
  );
}

/** Which language versions a post has, as a small pill. */
export function VersionBadge({ post }) {
  if (post.hasEn && post.hasMy) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#111] px-2.5 py-1 text-[11px] font-bold text-white">
        EN · <span lang="my">မြန်မာ</span>
      </span>
    );
  }
  if (post.hasMy) {
    return (
      <span lang="my" className="inline-flex items-center rounded-full bg-[#111] px-2.5 py-1 text-[11px] font-bold text-white">
        မြန်မာ
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#111] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
      EN
    </span>
  );
}

export default function PostCard({ post, index = 0 }) {
  const { lang } = useLang();
  const picked = pickVersion(post, lang);
  if (!picked) return null;
  const { version, lang: shownLang } = picked;
  const tilt = TILTS[index % TILTS.length];
  return (
    <Link
      href={`/article/${post.slug}`}
      className="group flex h-full flex-col rounded-[24px] border border-[#E2DDCE] bg-white p-6 shadow-[0_10px_30px_rgba(20,21,17,0.07)] transition duration-200 hover:-translate-y-1.5 hover:shadow-[0_20px_44px_rgba(20,21,17,0.13)]"
      style={{ transform: `rotate(${tilt})` }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="font-mono text-[12px] font-medium uppercase tracking-wide text-[#7A7D6F]">
          {formatDate(post.date)}
        </span>
        <VersionBadge post={post} />
      </div>
      <h3
        lang={shownLang === "my" ? "my" : undefined}
        className="text-[21px] font-extrabold leading-snug tracking-[-0.01em] text-[#111]"
      >
        {version.title}
      </h3>
      <p lang={shownLang === "my" ? "my" : undefined} className="mt-2.5 line-clamp-3 text-[14.5px] leading-relaxed text-[#55584E]">
        {version.excerpt}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        {post.categories.map((slug) => (
          <TagChip key={slug} tag={slug} />
        ))}
        <span className="ml-auto font-mono text-[12px] text-[#7A7D6F]">{version.readingTime} min read</span>
      </div>
    </Link>
  );
}
