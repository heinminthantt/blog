import Link from "next/link";
import SpaceScene from "./SpaceScene";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pb-32 pt-16 sm:px-6">
      <div className="overflow-hidden rounded-[28px] bg-[#FFF3B0] shadow-[0_18px_44px_rgba(20,21,17,0.10)]">
        <div className="relative h-36 sm:h-44">
          <SpaceScene className="absolute inset-0 h-full w-full" />
        </div>
        <div className="flex flex-col items-start gap-6 px-7 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-9">
          <div>
            <p className="text-[22px] font-extrabold tracking-[-0.01em] text-[#111]">More notes are on the way.</p>
            <p className="mt-1 max-w-md text-[14.5px] leading-relaxed text-[#55584E]">
              New posts land here as I learn. The full story of what I build lives on my portfolio.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/articles" className="rounded-full bg-[#111] px-5 py-3 text-[13.5px] font-bold text-white transition hover:bg-[#2a2a2a]">
              Browse articles
            </Link>
            <a href="https://heinminthant.com" target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-[#111] bg-white/60 px-5 py-3 text-[13.5px] font-bold text-[#111] transition hover:bg-white">
              heinminthant.com
            </a>
          </div>
        </div>
        <div className="border-t-2 border-dashed border-[#111]/15 px-7 py-7 sm:px-9">
          <div className="max-w-xl">
            <NewsletterForm />
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center justify-between gap-3 px-2 pt-7 text-[13px] text-[#55584E] sm:flex-row">
        <p>
          © 2026 <span className="font-bold text-[#111]">Hein Min Thant</span> — All rights reserved.
        </p>
        <div className="flex items-center gap-5 font-semibold">
          <a href="https://github.com/heinminthantt" target="_blank" rel="noopener noreferrer" className="transition hover:text-[#111]">GitHub</a>
          <a href="https://heinminthant.com" target="_blank" rel="noopener noreferrer" className="transition hover:text-[#111]">Portfolio</a>
          <Link href="/feed.xml" className="transition hover:text-[#111]">RSS</Link>
        </div>
      </div>
    </footer>
  );
}
