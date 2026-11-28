import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import DockNav from "@/components/DockNav";
import Footer from "@/components/Footer";
import { LangProvider } from "@/components/LangContext";
import { CategoriesProvider } from "@/components/CategoriesContext";
import { TagsProvider } from "@/components/TagsContext";
import { getCategories, getTags } from "@/lib/posts";
import "./globals.css";

export const metadata = {
  metadataBase: new URL("https://blog.heinminthant.com"),
  title: {
    default: "Hein's Blog — Notes on Code & Systems",
    template: "%s — Hein's Blog",
  },
  description:
    "Notes on code, systems, and the craft of building software. Documenting my software engineering journey, from low-level internals to the tools and systems I build every day. By Hein Min Thant.",
  applicationName: "Hein's Blog",
  keywords: ["Hein Min Thant", "blog", "software engineering", "JavaScript", "TypeScript", "Next.js", "Laravel", "Git", "systems"],
  authors: [{ name: "Hein Min Thant", url: "https://heinminthant.com" }],
  creator: "Hein Min Thant",
  openGraph: {
    title: "Hein's Blog — Notes on Code & Systems",
    description: "Notes on code, systems, and the craft of building software. By Hein Min Thant.",
    type: "website",
    locale: "en_US",
    url: "https://blog.heinminthant.com",
    siteName: "Hein's Blog",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hein's Blog — Notes on Code & Systems",
    description: "Notes on code, systems, and the craft of building software. By Hein Min Thant.",
  },
  robots: { index: true, follow: true },
  alternates: {
    canonical: "https://blog.heinminthant.com",
    types: { "application/rss+xml": "https://blog.heinminthant.com/feed.xml" },
  },
};

export default async function RootLayout({ children }) {
  const [categories, tags] = await Promise.all([getCategories(), getTags()]);
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
      <body className="graph-paper flex min-h-screen flex-col bg-bg text-text">
        <LangProvider>
          <CategoriesProvider categories={categories}>
            <TagsProvider tags={tags}>
              <div className="relative z-[1] flex-1">{children}</div>
              <Footer />
              <DockNav />
            </TagsProvider>
          </CategoriesProvider>
        </LangProvider>
      </body>
    </html>
  );
}
