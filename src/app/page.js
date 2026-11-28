import { getAllPosts, getAllCategories } from "@/lib/posts";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import PostFeed from "@/components/PostFeed";
import Reveal from "@/components/Reveal";

export const revalidate = 60;

export default async function Home() {
  const posts = await getAllPosts();
  const filters = await getAllCategories();
  const featuredPost = posts[0] || null;

  return (
    <main>
      <Hero />
      <div className="mt-8 sm:mt-12">
        <Marquee />
      </div>
      <section className="mx-auto w-full max-w-6xl px-4 pb-4 pt-12 sm:px-6" aria-label="Articles">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-[30px] font-extrabold tracking-[-0.02em] text-[#111] sm:text-[36px]">
              Latest articles
            </h2>
            <p className="font-mono text-[12.5px] uppercase tracking-widest text-[#7A7D6F]">
              {posts.length} {posts.length === 1 ? "post" : "posts"} · EN &amp; <span lang="my">မြန်မာ</span>
            </p>
          </div>
        </Reveal>
        <PostFeed posts={posts} filters={filters} featuredPost={featuredPost} />
      </section>
    </main>
  );
}
