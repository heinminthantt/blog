import Link from "next/link";
import Reveal from "@/components/Reveal";
import SpaceScene from "@/components/SpaceScene";

export const metadata = {
  title: "About",
  description: "Hein Min Thant is a full-stack developer from Magway, Myanmar, and the founder of Indeware. This blog is where he documents what he learns.",
  alternates: { canonical: "https://blog.heinminthant.com/about" },
};

const BARS = [
  { label: "Web apps", detail: "Next.js, TypeScript, React, Tailwind", bg: "#BFE3F5", rotate: "-0.6deg" },
  { label: "Systems & backends", detail: "Laravel, Spring Boot, PostgreSQL, Supabase", bg: "#C8F0D8", rotate: "0.5deg" },
  { label: "Writing", detail: "Notes on code and systems, in English and Burmese", bg: "#F5B8D0", rotate: "-0.4deg" },
];

const FACTS = [
  { k: "Based in", v: "Magway, Myanmar" },
  { k: "Day job", v: "Founder & developer, Indeware" },
  { k: "Focus", v: "Web apps, systems, and the craft behind them" },
  { k: "Elsewhere", v: "heinminthant.com · GitHub @heinminthantt" },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-4 pt-10 sm:px-6 sm:pt-14">
      <Reveal>
        <p className="font-mono text-[12.5px] font-bold uppercase tracking-[0.18em] text-[#6B93A8]">About</p>
        <h1 className="mt-3 max-w-3xl text-[clamp(2.4rem,6vw,4rem)] font-extrabold uppercase leading-[1.0] tracking-[-0.03em] text-[#111]">
          Hi, I&apos;m Hein Min Thant
        </h1>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <Reveal>
          <div className="h-full rounded-[28px] border border-[#E2DDCE] bg-white p-7 shadow-[0_14px_36px_rgba(20,21,17,0.08)] sm:p-9" style={{ transform: "rotate(-0.5deg)" }}>
            <div className="prose-blog">
              <p>
                I&apos;m a full-stack developer from <strong>Magway, Myanmar</strong>, and the founder of{" "}
                <strong>Indeware</strong>, a small studio building websites and software for growing businesses.
              </p>
              <p>
                Most of my days go into web applications and the systems behind them: interfaces people enjoy
                using, backends that stay out of the way, and databases that tell the truth. My working stack is
                Next.js and TypeScript on the front, Laravel, Spring Boot, and PostgreSQL behind it.
              </p>
              <p>
                This blog is my notebook in public. I write to document what I learn, because explaining a thing
                in writing is the most reliable way I know to actually understand it. Some posts are in English,
                some are in <span lang="my">မြန်မာ</span>, and most start as a problem I hit while building something real.
              </p>
              <p>
                If any of it helps you ship something, it has done its job.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="https://heinminthant.com" target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#111] px-5 py-3 text-[13.5px] font-bold text-white transition hover:bg-[#2a2a2a]">
                Visit my portfolio
              </a>
              <a href="https://github.com/heinminthantt" target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-[#111] bg-white px-5 py-3 text-[13.5px] font-bold text-[#111] transition hover:bg-[#FAF8F2]">
                GitHub
              </a>
              <Link href="/articles" className="rounded-full border-2 border-[#111] bg-[#C6F135] px-5 py-3 text-[13.5px] font-bold text-[#111] transition hover:brightness-105">
                Read the blog
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="flex flex-col gap-8">
          <Reveal delay={0.08}>
            <div className="overflow-hidden rounded-[28px] border border-[#E2DDCE] bg-white shadow-[0_14px_36px_rgba(20,21,17,0.08)]" style={{ transform: "rotate(0.8deg)" }}>
              <div className="relative h-40">
                <SpaceScene className="absolute inset-0 h-full w-full" />
              </div>
              <dl className="space-y-4 px-7 py-6">
                {FACTS.map((f) => (
                  <div key={f.k} className="flex flex-col gap-0.5 border-b border-dashed border-[#E2DDCE] pb-3 last:border-0 last:pb-0">
                    <dt className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A7D6F]">{f.k}</dt>
                    <dd className="text-[15px] font-semibold text-[#141511]">{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>

      <Reveal>
        <h2 className="mb-6 mt-14 text-[26px] font-extrabold tracking-[-0.02em] text-[#111]">What I do</h2>
      </Reveal>
      <div className="flex flex-col gap-4">
        {BARS.map((bar, i) => (
          <Reveal key={bar.label} delay={i * 0.07}>
            <div
              className="flex flex-col gap-1 rounded-[20px] px-6 py-5 shadow-[0_10px_26px_rgba(20,21,17,0.08)] sm:flex-row sm:items-center sm:justify-between"
              style={{ backgroundColor: bar.bg, transform: `rotate(${bar.rotate})` }}
            >
              <span className="text-[19px] font-extrabold text-[#111]">{bar.label}</span>
              <span className="text-[14px] font-medium text-[#3f4438]">{bar.detail}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </main>
  );
}
