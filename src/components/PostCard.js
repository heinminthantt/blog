"use client";
import Link from "next/link";
import { tagColor } from "@/lib/tagColors";
import { formatDate } from "@/lib/format";
import { useLang, pickVersion } from "./LangContext";

export { formatDate };

const TILTS = ["-1.2deg", "1deg", "-0.6deg", "1.4deg", "-1.4deg", "0.7deg"];

export function TagChip({ tag }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-[#111]"
      style={{ backgroundColor: tagColor(tag) }}
    >
      {tag}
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
        {post.tags.map((tag) => (
          <TagChip key={tag} tag={tag} />
        ))}
        <span className="ml-auto font-mono text-[12px] text-[#7A7D6F]">{version.readingTime} min read</span>
      </div>
    </Link>
  );
}
