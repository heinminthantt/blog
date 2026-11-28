import { getAllPosts } from "@/lib/posts";

const BASE = "https://blog.heinminthant.com";

export default function sitemap() {
  const posts = getAllPosts();
  const latest = posts[0]?.date ? new Date(posts[0].date) : new Date();
  return [
    { url: `${BASE}/`, lastModified: latest, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/articles`, lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/about`, lastModified: latest, changeFrequency: "monthly", priority: 0.7 },
    ...posts.map((post) => ({
      url: `${BASE}/article/${post.slug}`,
      lastModified: post.date ? new Date(post.date) : latest,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ];
}
