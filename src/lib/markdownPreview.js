// src/lib/markdownPreview.js
//
// Client-side markdown renderer for the admin editor's live preview.
//
// The public article page renders post bodies with next-mdx-remote
// (MDXRemote from "next-mdx-remote/rsc"), which compiles MDX through
// @mdx-js/mdx. That compiler's pipeline is micromark -> mdast ->
// hast -> React elements, i.e. exactly the packages driven directly
// here: unified + remark-parse (markdown to mdast) + remark-rehype
// (mdast to hast) + hast-util-to-jsx-runtime (hast to React). Those
// packages were already in the dependency tree via next-mdx-remote;
// they are now direct dependencies so this import is stable.
//
// The component overrides below are the same ones the article page
// passes to MDXRemote (heading anchor ids via slugifyHeading,
// external links opening in a new tab), and callers wrap the result
// in the same .prose-blog container the article page uses, so for
// ordinary markdown the preview is what publishing produces.
//
// Deliberate differences from the article renderer:
// - MDX-only syntax (JSX tags, {expressions}) is not evaluated; the
//   posts are plain markdown, and such text shows literally here.
// - Raw HTML blocks are dropped by remark-rehype instead of being
//   rendered the way MDX would render them as JSX.

import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { slugifyHeading } from "./text";

const processor = unified().use(remarkParse).use(remarkRehype);

// Same helper the article page uses to read a heading's plain text.
function nodeText(children) {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(nodeText).join("");
  if (children && typeof children === "object" && children.props) return nodeText(children.props.children);
  return "";
}

// Mirrors `mdxComponents` in src/app/article/[slug]/page.js.
const previewComponents = {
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

/** Render a markdown string to React elements for the editor preview. */
export function renderMarkdownPreview(source = "") {
  const mdast = processor.parse(String(source));
  const hast = processor.runSync(mdast);
  return toJsxRuntime(hast, {
    Fragment,
    jsx,
    jsxs,
    components: previewComponents,
  });
}
