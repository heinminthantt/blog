# Hein's Blog — Notes on Code & Systems

Personal blog of Hein Min Thant, live at [blog.heinminthant.com](https://blog.heinminthant.com).
Design follows the Creatie scrapbook pattern of [heinminthant.com](https://heinminthant.com):
cream graph paper, hand-drawn hills, sticker cards, liquid-glass dock nav.

## Stack

- Next.js 16 (App Router) + React 19, Tailwind CSS v4
- Posts are markdown files in `content/`, parsed with gray-matter and rendered with next-mdx-remote
- Geist Sans/Mono for English, MiSans Myanmar for Burmese text
- Framer Motion for choreography

## Writing a post

Add a markdown file to `content/` with frontmatter:

```yaml
---
title: "Post title"
date: "2026-11-28"
summary: "Plain text summary, no markdown characters."
tags: ["javascript", "systems"]
lang: "en" # or "my" for Burmese
translation: "mm-post-slug" # optional: slug of the other-language version
---
```

All data access goes through `src/lib/posts.js` (`getAllPosts`, `getPostBySlug`,
`getRelatedPosts`, `getAllTags`), so the file source can later be swapped for
a database source without changing the pages.

## Develop

```bash
npm install
npm run dev
npm run build
```
