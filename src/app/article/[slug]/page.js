import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ArrowLeft, ArrowRight, Clock3, CalendarDays } from "lucide-react";
import { getAllPosts, getPostBySlug, getRelatedPosts, getAdjacentPosts, slugifyHeading, stripMarkdown } from "@/lib/posts";
import ReadingProgress from "@/components/ReadingProgress";
import ArticleEngagement from "@/components/ArticleEngagement";
import Comments from "@/components/Comments";
import NewsletterForm from "@/components/NewsletterForm";
import PostCard, { TagChip, LangBadge, formatDate } from "@/components/PostCard";
import Reveal from "@/components/Reveal";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `https://blog.heinminthant.com/article/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `https://blog.heinminthant.com/article/${post.slug}`,
      publishedTime: post.date,
      authors: ["Hein Min Thant"],
      tags: post.tags,
    },
  };
}

function nodeText(children) {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(nodeText).join("");
  if (children && typeof children === "object" && children.props) return nodeText(children.props.children);
  return "";
}

const mdxComponents = {
  h2: ({ children }) => <h2 id={slugifyHeading(nodeText(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={slugifyHeading(nodeText(children))}>{children}</h3>,
  a: ({ href, children }) => {
    const external = href && /^https?:\/\//.test(href);
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
    ) : (
      <a href={href}>{children}</a>
    );
  },
};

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

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post, 3);
  const { prev, next } = await getAdjacentPosts(post);
  const isMy = post.lang === "my";
  const translationPost = post.translation ? await getPostBySlug(post.translation) : null;

  return (
    <>
      <ReadingProgress />
      <main className="mx-auto w-full max-w-6xl px-4 pb-4 pt-8 sm:px-6 sm:pt-12">
        <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12">
          {/* Table of contents: sticky sidebar on desktop */}
          {post.headings.length > 0 && (
            <aside className="hidden lg:block">
              <div className="sticky top-10 rounded-[20px] border border-[#E2DDCE] bg-white/80 p-5">
                <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A7D6F]">On this page</p>
                <TocList headings={post.headings} />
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
                  <Clock3 size={14} aria-hidden /> {post.readingTime} min read
                </span>
                <LangBadge lang={post.lang} />
              </div>
              <h1 className="mt-4 text-[clamp(2rem,5.5vw,3.2rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#111]">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="mt-4 text-[17px] leading-relaxed text-[#55584E]">{stripMarkdown(post.excerpt)}</p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {post.tags.map((tag) => (
                  <TagChip key={tag} tag={tag} />
                ))}
                {translationPost && (
                  <Link
                    href={`/article/${translationPost.slug}`}
                    lang={translationPost.lang === "my" ? "my" : undefined}
                    className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#111] px-4 py-2 text-[12.5px] font-bold text-white transition hover:bg-[#2a2a2a]"
                  >
                    {translationPost.lang === "my" ? "မြန်မာဘာသာဖြင့် ဖတ်ရန်" : "Read in English"}
                  </Link>
                )}
              </div>
            </header>

            {/* Table of contents: collapsible on smaller screens */}
            {post.headings.length > 0 && (
              <details className="mt-8 rounded-[20px] border border-[#E2DDCE] bg-white/80 p-5 lg:hidden">
                <summary className="cursor-pointer font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A7D6F]">
                  On this page
                </summary>
                <div className="mt-3">
                  <TocList headings={post.headings} />
                </div>
              </details>
            )}

            <div className="mt-7">
              <ArticleEngagement slug={post.slug} postId={post.id} initialViews={post.viewCount} lang={post.lang} />
            </div>

            <div className="prose-blog mt-8 border-t-2 border-dashed border-[#D5CFBB] pt-4">
              <MDXRemote source={post.content} components={mdxComponents} />
            </div>

            <Comments postId={post.id} lang={post.lang} />

            <div className="mt-12 rounded-[24px] border border-[#E2DDCE] bg-[#FFF3B0]/60 p-6 sm:p-7">
              <p className="mb-4 max-w-md text-[15px] leading-relaxed text-[#55584E]">
                <span className="font-extrabold text-[#111]">Enjoying these notes?</span> One short email when a
                new post lands. No noise, ever.
              </p>
              <NewsletterForm compact />
            </div>

            {/* Previous / next */}
            {(prev || next) && (
              <nav aria-label="More articles" className="mt-14 grid gap-4 border-t-2 border-dashed border-[#D5CFBB] pt-8 sm:grid-cols-2">
                {prev ? (
                  <Link href={`/article/${prev.slug}`} className="group rounded-[20px] border border-[#E2DDCE] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(20,21,17,0.10)]">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A7D6F]">
                      <ArrowLeft size={13} aria-hidden /> Older post
                    </span>
                    <span lang={prev.lang === "my" ? "my" : undefined} className="mt-2 block text-[16px] font-extrabold leading-snug text-[#111]">{prev.title}</span>
                  </Link>
                ) : <span className="hidden sm:block" />}
                {next && (
                  <Link href={`/article/${next.slug}`} className="group rounded-[20px] border border-[#E2DDCE] bg-white p-5 text-right transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(20,21,17,0.10)]">
                    <span className="flex items-center justify-end gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A7D6F]">
                      Newer post <ArrowRight size={13} aria-hidden />
                    </span>
                    <span lang={next.lang === "my" ? "my" : undefined} className="mt-2 block text-[16px] font-extrabold leading-snug text-[#111]">{next.title}</span>
                  </Link>
                )}
              </nav>
            )}
          </article>
        </div>

        {/* Related posts */}
        {related.length > 0 && (
          <section className="mt-16" aria-label="Related articles">
            <Reveal>
              <h2 className="mb-6 text-[26px] font-extrabold tracking-[-0.02em] text-[#111]">Related reading</h2>
            </Reveal>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel, i) => (
                <Reveal key={rel.slug} delay={Math.min(i * 0.06, 0.2)} className="h-full">
                  <PostCard post={rel} index={i} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
