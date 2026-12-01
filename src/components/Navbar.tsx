"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Camera, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isStudio = pathname === "/studio";

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/#about" },
    { label: "Gallery", href: "/#gallery" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#352A25] bg-[#F5EBD7]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Retro Wordmark Logo */}
        <Link href="/" className="group flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: -8, scale: 1.05 }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#352A25] bg-[#C83D36] text-[#FFF9EF] shadow-retro-sm"
          >
            <Camera className="h-5 w-5" strokeWidth={2.5} />
          </motion.div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-2xl tracking-tight text-[#352A25] transition-colors group-hover:text-[#C83D36]">
              potoyu<span className="text-[#C83D36]">.</span>
            </span>
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-[#352A25]/70">
              RETRO BOOTH &lsquo;89
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="relative font-mono text-xs font-bold uppercase tracking-widest text-[#352A25] transition-colors hover:text-[#C83D36]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Primary CTA + Mobile Menu Button */}
        <div className="flex items-center gap-3">
          <Link href="/studio">
            <motion.span
              whileHover={{ y: -2, x: -1 }}
              whileTap={{ y: 1, x: 1 }}
              className={`inline-flex items-center gap-2 rounded-full border-2 border-[#352A25] px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider shadow-retro-sm transition-colors ${
                isStudio
                  ? "bg-[#E8C66A] text-[#352A25]"
                  : "bg-[#C83D36] text-[#FFF9EF] hover:bg-[#b5332d]"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              START PHOTO
            </motion.span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#352A25] bg-[#FFF9EF] text-[#352A25] shadow-retro-sm md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="border-t-2 border-[#352A25] bg-[#FFF9EF] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border-2 border-[#352A25]/15 bg-[#F5EBD7]/60 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-[#352A25]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
}
