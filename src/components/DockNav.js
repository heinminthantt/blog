"use client";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, CircleUserRound, ArrowUpRight } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Home", icon: Home, bg: "#C6F135", external: false },
  { href: "/articles", label: "Articles", icon: Newspaper, bg: "#BFE3F5", external: false },
  { href: "/about", label: "About", icon: CircleUserRound, bg: "#F5B8D0", external: false },
  { href: "https://heinminthant.com", label: "Portfolio", icon: ArrowUpRight, bg: "#FF9F43", external: true },
];

export default function DockNav() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`) || (href === "/articles" && pathname.startsWith("/article/"));

  return (
    <motion.nav
      aria-label="Primary"
      className="fixed bottom-4 left-1/2 z-50 sm:bottom-6"
      initial={reduce ? { x: "-50%" } : { y: 80, opacity: 0, x: "-50%" }}
      animate={{ y: 0, opacity: 1, x: "-50%" }}
      transition={{ type: "spring", stiffness: 140, damping: 18, delay: 0.4 }}
    >
      <div className="liquid-glass flex items-center gap-2 rounded-[24px] p-2">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = !item.external && isActive(item.href);
          const tile = (
            <span
              className="relative flex h-11 items-center justify-center gap-1.5 rounded-[14px] px-3 text-[#111] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_8px_rgba(0,0,0,0.15)]"
              style={{ backgroundColor: item.bg, outline: active ? "2.5px solid #111" : "none", outlineOffset: 2 }}
            >
              <span className="pointer-events-none absolute inset-0 rounded-[14px] bg-gradient-to-b from-white/50 via-white/10 to-transparent" aria-hidden />
              <Icon size={20} strokeWidth={2.4} aria-hidden className="relative" />
              <span className="relative hidden text-[13px] font-bold sm:inline">{item.label}</span>
            </span>
          );
          const motionProps = {
            whileHover: reduce ? undefined : { scale: 1.1, y: -4 },
            whileTap: reduce ? undefined : { scale: 0.92 },
            transition: { type: "spring", stiffness: 320, damping: 15 },
            className: "relative flex min-h-[44px] min-w-[44px] items-center justify-center",
          };
          return item.external ? (
            <motion.a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${item.label} (opens heinminthant.com)`} title={item.label} {...motionProps}>
              {tile}
            </motion.a>
          ) : (
            <motion.span key={item.label} {...motionProps}>
              <Link href={item.href} aria-label={item.label} title={item.label} aria-current={active ? "page" : undefined} className="flex items-center justify-center">
                {tile}
              </Link>
            </motion.span>
          );
        })}
      </div>
    </motion.nav>
  );
}
