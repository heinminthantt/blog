import { getAllPosts, defaultVersion, stripMarkdown } from "@/lib/posts";

export const revalidate = 60;

const BASE = "https://blog.heinminthant.com";

function escapeXml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = await getAllPosts();
  const items = posts
    .map((post) => {
      const version = defaultVersion(post);
      const url = `${BASE}/article/${post.slug}`;
      const pubDate = post.date ? new Date(`${post.date}T00:00:00Z`).toUTCString() : new Date().toUTCString();
      const categories = (post.categories || []).map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n");
      return `    <item>
      <title>${escapeXml(version.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(stripMarkdown(version.excerpt))}</description>
${categories}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Hein's Blog — Notes on Code &amp; Systems</title>
    <link>${BASE}</link>
    <description>Notes on code, systems, and the craft of building software. By Hein Min Thant.</description>
    <language>en</language>
    <atom:link href="${BASE}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
