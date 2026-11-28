"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, CalendarDays } from "lucide-react";
import ArticleEngagement from "./ArticleEngagement";
import Comments from "./Comments";
import NewsletterForm from "./NewsletterForm";
import { TagChip, TagPill, VersionBadge, formatDate } from "./PostCard";
import { useLang, pickVersion } from "./LangContext";
import { stripMarkdown } from "@/lib/text";

function TocList({ headings }) {
  return (
    <ul className="space-y-2">
      {headings.map((h) => (
        <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
          <a href={`#${h.id}`} className="text-[13.5px] font-medium leading-snug text-[#55584E] transition hover:text-[#111] hover:underline">
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

function LangToggle({ post, activeLang, onChange }) {
  if (!(post.hasEn && post.hasMy)) return null;
  const base = "rounded-full px-4 py-2 text-[12.5px] font-bold transition";
  return (
    <div className="ml-auto flex rounded-full border border-[#E2DDCE] bg-white p-1" role="group" aria-label="Post language">
      <button
        type="button"
        onClick={() => onChange("en")}
        aria-pressed={activeLang === "en"}
        className={`${base} ${activeLang === "en" ? "bg-[#111] text-white" : "text-[#55584E] hover:text-[#111]"}`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange("my")}
        aria-pressed={activeLang === "my"}
        lang="my"
        className={`${base} ${activeLang === "my" ? "bg-[#111] text-white" : "text-[#55584E] hover:text-[#111]"}`}
      >
        မြန်မာ
      </button>
    </div>
  );
}

// The article body area: header, language toggle, engagement, the active
// language's MDX (rendered on the server and passed in), comments and the
// newsletter block. One post, one URL, one view/like/comment stream; the
// toggle only changes which language version is on screen.
export default function ArticleView({ post, enBody, myBody, prev, next }) {
  const { lang, setLang } = useLang();
  const picked = pickVersion(post, lang);
  if (!picked) return null;
  const { version, lang: activeLang } = picked;
  const isMy = activeLang === "my";
  const headings = version.headings || [];
  const body = activeLang === "my" ? myBody : enBody;

  const prevPicked = prev ? pickVersion(prev, lang) : null;
  const nextPicked = next ? pickVersion(next, lang) : null;

  return (
    <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12">
      {headings.length > 0 && (
        <aside className="hidden lg:block">
          <div className="sticky top-10 rounded-[20px] border border-[#E2DDCE] bg-white/80 p-5">
            <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A7D6F]">On this page</p>
            <TocList headings={headings} />
          </div>
        </aside>
      )}

      <article className="mx-auto w-full max-w-[720px]" lang={isMy ? "my" : undefined}>
        <Link href="/articles" className="inline-flex items-center gap-2 rounded-full border border-[#E2DDCE] bg-white px-4 py-2 text-[13px] font-bold text-[#141511] transition hover:border-[#111]">
          <ArrowLeft size={14} aria-hidden /> All articles
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-medium text-[#55584E]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} aria-hidden /> {formatDate(post.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={14} aria-hidden /> {version.readingTime} min read
            </span>
            <VersionBadge post={post} />
          </div>
          <h1 className="mt-4 text-[clamp(2rem,5.5vw,3.2rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#111]">
            {version.title}
          </h1>
          {version.excerpt && (
            <p className="mt-4 text-[17px] leading-relaxed text-[#55584E]">{stripMarkdown(version.excerpt)}</p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {post.categories.map((slug) => (
              <TagChip key={slug} tag={slug} />
            ))}
            <LangToggle post={post} activeLang={activeLang} onChange={setLang} />
          </div>
          {post.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-label="Tags">
              {post.tags.map((slug) => (
                <TagPill key={slug} tag={slug} />
              ))}
            </div>
          )}
        </header>

        {headings.length > 0 && (
          <details className="mt-8 rounded-[20px] border border-[#E2DDCE] bg-white/80 p-5 lg:hidden">
            <summary className="cursor-pointer font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A7D6F]">
              On this page
            </summary>
            <div className="mt-3">
              <TocList headings={headings} />
            </div>
          </details>
        )}

        <div className="mt-7">
          <ArticleEngagement slug={post.slug} postId={post.id} initialViews={post.viewCount} lang={activeLang} />
        </div>

        <div className="prose-blog mt-8 border-t-2 border-dashed border-[#D5CFBB] pt-4">{body}</div>

        <Comments postId={post.id} lang={activeLang} />

        <div className="mt-12 rounded-[24px] border border-[#E2DDCE] bg-[#FFF3B0]/60 p-6 sm:p-7">
          <p className="mb-4 max-w-md text-[15px] leading-relaxed text-[#55584E]">
            <span className="font-extrabold text-[#111]">Enjoying these notes?</span> One short email when a new
            post lands. No noise, ever.
          </p>
          <NewsletterForm compact />
        </div>

        {(prev || next) && (
          <nav aria-label="More articles" className="mt-14 grid gap-4 border-t-2 border-dashed border-[#D5CFBB] pt-8 sm:grid-cols-2">
            {prev ? (
              <Link href={`/article/${prev.slug}`} className="group rounded-[20px] border border-[#E2DDCE] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(20,21,17,0.10)]">
                <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A7D6F]">
                  <ArrowLeft size={13} aria-hidden /> Older post
                </span>
                <span lang={prevPicked?.lang === "my" ? "my" : undefined} className="mt-2 block text-[16px] font-extrabold leading-snug text-[#111]">
                  {prevPicked?.version.title}
                </span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next && (
              <Link href={`/article/${next.slug}`} className="group rounded-[20px] border border-[#E2DDCE] bg-white p-5 text-right transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(20,21,17,0.10)]">
                <span className="flex items-center justify-end gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A7D6F]">
                  Newer post <ArrowRight size={13} aria-hidden />
                </span>
                <span lang={nextPicked?.lang === "my" ? "my" : undefined} className="mt-2 block text-[16px] font-extrabold leading-snug text-[#111]">
                  {nextPicked?.version.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </article>
    </div>
  );
}
