"use client";
import { motion, useReducedMotion } from "framer-motion";
import SpaceScene from "./SpaceScene";

const LINES = ["Notes on code,", "systems", "& craft."];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};
const wordVar = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { type: "spring", stiffness: 210, damping: 26 } },
};
const fadeVar = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 0.61, 0.36, 1] } },
};

const STICKERS = [
  { label: "Next.js", bg: "#C6F135", className: "right-[6%] -top-4 rotate-6" },
  { label: "Laravel", bg: "#F5B8D0", className: "left-[5%] top-[38%] -rotate-3" },
  { label: "Git", bg: "#FFF3B0", className: "right-[4%] bottom-[10%] rotate-2" },
];

export default function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
      <motion.div variants={container} initial={reduce ? false : "hidden"} animate="show">
        {/* Headline block stays on the cream graph paper, never over the
            dark space panel, so the text and badge are always readable. */}
        <div className="relative flex flex-col items-center px-5 pt-6 text-center sm:px-10 sm:pt-10">
          <motion.p variants={fadeVar} className="text-[15px] font-extrabold uppercase tracking-[0.14em] text-[#111]">
            hein<span className="text-[#FF9F43]">.</span>blog
          </motion.p>

          {/* Liquid glass badge: in normal flow above the headline, with a
              clear margin, so it can never overlap the headline text. */}
          <motion.div variants={fadeVar} className="liquid-glass mb-8 mt-6 flex items-center gap-3 rounded-full py-2 pl-2 pr-5">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111] text-[12px] font-bold text-white ring-2 ring-white">
              HM
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#2ecc71] ring-2 ring-white" aria-hidden />
            </span>
            <span className="text-left leading-tight">
              <span className="block text-[13.5px] font-bold text-[#111]">Hein Min Thant</span>
              <span className="block text-[12px] font-medium text-[#3f4438]">Writing &amp; learning, in public</span>
            </span>
          </motion.div>

          <h1 className="text-[clamp(2.7rem,8.5vw,6.2rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-[#111]">
            {LINES.map((line) => (
              <span key={line} className="block">
                {line.split(" ").map((word, i) => (
                  <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                    <motion.span variants={wordVar} className="inline-block will-change-transform">
                      {word}
                    </motion.span>
                    {i < line.split(" ").length - 1 ? "\u00A0" : ""}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <motion.p variants={fadeVar} className="mt-6 max-w-xl text-[16px] font-medium leading-relaxed text-[#55584E] sm:text-[17px]">
            Documenting my software engineering journey, from low-level internals to the tools and systems I build every day.
          </motion.p>
        </div>

        {/* Astro scene panel below the headline */}
        <motion.div variants={fadeVar} className="relative mt-10 sm:mt-12">
          <div className="relative overflow-hidden rounded-[32px] shadow-[0_24px_60px_rgba(10,14,29,0.38)]">
            <SpaceScene className="block h-56 w-full sm:h-80" />
          </div>

          {/* Scattered sticker pills (desktop only, kept off the text block) */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
            {STICKERS.map((s) => (
              <span
                key={s.label}
                className={`absolute flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold text-[#111] shadow-[0_8px_20px_rgba(10,14,29,0.3)] ${s.className}`}
                style={{ backgroundColor: s.bg }}
              >
                <span className="h-2 w-2 rounded-full bg-[#111]" />
                {s.label}
              </span>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
