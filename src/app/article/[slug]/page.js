import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getAllPosts, getPostBySlug, getRelatedPosts, getAdjacentPosts, defaultVersion, slugifyHeading } from "@/lib/posts";
import ReadingProgress from "@/components/ReadingProgress";
import ArticleView from "@/components/ArticleView";
import PostCard from "@/components/PostCard";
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
  const version = defaultVersion(post);
  return {
    title: version.title,
    description: version.excerpt,
    alternates: { canonical: `https://blog.heinminthant.com/article/${post.slug}` },
    openGraph: {
      title: version.title,
      description: version.excerpt,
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

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post, 3);
  const { prev, next } = await getAdjacentPosts(post);

  // Both language bodies are rendered here on the server; the client
  // ArticleView shows the one matching the reader's language toggle.
  const enBody = post.versions.en ? <MDXRemote source={post.versions.en.content} components={mdxComponents} /> : null;
  const myBody = post.versions.my ? <MDXRemote source={post.versions.my.content} components={mdxComponents} /> : null;

  return (
    <>
      <ReadingProgress />
      <main className="mx-auto w-full max-w-6xl px-4 pb-4 pt-8 sm:px-6 sm:pt-12">
        <ArticleView post={post} enBody={enBody} myBody={myBody} prev={prev} next={next} />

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
