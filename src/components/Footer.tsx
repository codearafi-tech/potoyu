import Link from "next/link";
import { Camera, Heart, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t-2 border-[#352A25] bg-[#352A25] text-[#F5EBD7]">
      <div className="h-3 w-full retro-checker opacity-25" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#F5EBD7] bg-[#C83D36] text-[#FFF9EF]">
                <Camera className="h-4 w-4" />
              </div>
              <span className="font-display text-2xl tracking-tight text-[#FFF9EF]">
                potoyu<span className="text-[#E8C66A]">.</span>
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#F5EBD7]/75">
              A nostalgic 80s–90s photo booth experience reimagined for the modern web. Instant prints, timeless keepsakes.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 font-mono text-xs font-bold uppercase tracking-widest md:justify-center">
            <Link href="/" className="transition-colors hover:text-[#E8C66A]">
              Home
            </Link>
            <Link href="/#about" className="transition-colors hover:text-[#E8C66A]">
              About
            </Link>
            <Link href="/#gallery" className="transition-colors hover:text-[#E8C66A]">
              Gallery
            </Link>
            <Link href="/studio" className="text-[#DFA6A0] transition-colors hover:text-[#FFF9EF]">
              Studio
            </Link>
          </div>

          <div className="flex flex-col items-start gap-2 md:items-end">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5EBD7]/30 bg-[#FFF9EF]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#E8C66A]">
              <Sparkles className="h-3.5 w-3.5" />
              100% Private Browser Processing
            </span>
            <p className="flex items-center gap-1.5 font-mono text-xs text-[#F5EBD7]/70">
              Made with <Heart className="h-3.5 w-3.5 fill-[#C83D36] text-[#C83D36]" /> &bull; &copy; {new Date().getFullYear()} potoyu.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
