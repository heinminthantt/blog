import { getAllPosts, getAllCategories } from "@/lib/posts";
import PostFeed from "@/components/PostFeed";
import Reveal from "@/components/Reveal";

export const metadata = {
  title: "All Articles",
  description: "Every article on Hein's Blog: notes on code, systems, and the craft of building software, in English and Burmese.",
  alternates: { canonical: "https://blog.heinminthant.com/articles" },
};

export const revalidate = 60;

export default async function ArticlesPage() {
  const posts = await getAllPosts();
  const filters = await getAllCategories();

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-4 pt-10 sm:px-6 sm:pt-14">
      <Reveal>
        <p className="font-mono text-[12.5px] font-bold uppercase tracking-[0.18em] text-[#6B93A8]">The archive</p>
        <h1 className="mt-3 text-[clamp(2.4rem,6vw,4rem)] font-extrabold uppercase leading-[1.0] tracking-[-0.03em] text-[#111]">
          All articles
        </h1>
        <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-[#55584E]">
          Everything published here, newest first. Search it, filter by topic; most posts read in both English
          and <span lang="my">မြန်မာ</span>, switchable on the article page.
        </p>
      </Reveal>
      <div className="mt-10">
        <PostFeed posts={posts} filters={filters} />
      </div>
    </main>
  );
}
