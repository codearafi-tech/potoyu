"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Download,
  Film,
  Heart,
  Image as ImageIcon,
  Sliders,
  Sparkles,
  Star,
  Timer,
  X,
} from "lucide-react";
import { GALLERY_SAMPLES } from "@/constants/photobooth";
import { GallerySample } from "@/types/photobooth";
import {
  FloatingRetroBadge,
  HandDrawnArrow,
  RetroStarDoodle,
  VintageCameraIllustration,
} from "@/components/RetroDecorations";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Step Inside & Pose",
    description:
      "Allow camera access, flip mirror mode if you like, and pick 3 or 4 photo frames for your retro strip.",
    icon: Camera,
    bg: "bg-[#FFF9EF]",
    accent: "bg-[#C83D36] text-[#FFF9EF]",
    rotate: "-1.5deg",
  },
  {
    step: "02",
    title: "3.. 2.. 1.. Flash!",
    description:
      "Strike a pose as our automated 80s booth counts down with authentic shutter clicks and bright flash frames.",
    icon: Timer,
    bg: "bg-[#E8C66A]",
    accent: "bg-[#352A25] text-[#FFF9EF]",
    rotate: "1.2deg",
  },
  {
    step: "03",
    title: "Style & Keep Forever",
    description:
      "Apply analog film filters, pick paper & frame colors, stick retro doodles, and export your crisp PNG strip.",
    icon: Sparkles,
    bg: "bg-[#DFA6A0]",
    accent: "bg-[#FFF9EF] text-[#352A25]",
    rotate: "-1deg",
  },
];

function SamplePortraitGraphic({
  type,
  gradient,
  caption,
}: {
  type: "couple" | "friends" | "solo" | "party";
  gradient: string;
  caption: string;
}) {
  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-md border-2 border-[#352A25] bg-gradient-to-br ${gradient} flex items-center justify-center`}
    >
      {/* Retro Silhouette Characters */}
      {type === "friends" && (
        <div className="flex items-end gap-2 translate-y-2">
          <div className="flex flex-col items-center">
            <div className="h-7 w-7 rounded-full border-2 border-[#352A25] bg-[#FFF9EF]" />
            <div className="mt-0.5 h-8 w-10 rounded-t-xl border-2 border-[#352A25] bg-[#352A25]" />
          </div>
          <div className="flex flex-col items-center">
            <div className="h-8 w-8 rounded-full border-2 border-[#352A25] bg-[#F5EBD7]" />
            <div className="mt-0.5 h-9 w-11 rounded-t-xl border-2 border-[#352A25] bg-[#C83D36]" />
          </div>
        </div>
      )}
      {type === "couple" && (
        <div className="flex items-end gap-1 translate-y-2">
          <div className="flex flex-col items-center -rotate-3">
            <div className="h-7 w-7 rounded-full border-2 border-[#352A25] bg-[#FFF9EF]" />
            <div className="mt-0.5 h-8 w-9 rounded-t-xl border-2 border-[#352A25] bg-[#E8C66A]" />
          </div>
          <Heart className="mb-8 h-4 w-4 fill-[#C83D36] text-[#352A25]" />
          <div className="flex flex-col items-center rotate-3">
            <div className="h-7 w-7 rounded-full border-2 border-[#352A25] bg-[#F5EBD7]" />
            <div className="mt-0.5 h-8 w-9 rounded-t-xl border-2 border-[#352A25] bg-[#352A25]" />
          </div>
        </div>
      )}
      {type === "solo" && (
        <div className="flex flex-col items-center translate-y-2">
          <div className="h-9 w-9 rounded-full border-2 border-[#352A25] bg-[#FFF9EF] flex items-center justify-center">
            <span className="text-[10px] font-bold text-[#352A25]">^‿^</span>
          </div>
          <div className="mt-1 h-9 w-12 rounded-t-2xl border-2 border-[#352A25] bg-[#DFA6A0]" />
        </div>
      )}
      {type === "party" && (
        <div className="flex items-end gap-1.5 translate-y-2">
          <div className="h-11 w-7 rounded-t-full border-2 border-[#352A25] bg-[#E8C66A]" />
          <div className="h-14 w-8 rounded-t-full border-2 border-[#352A25] bg-[#FFF9EF]" />
          <div className="h-10 w-7 rounded-t-full border-2 border-[#352A25] bg-[#C83D36]" />
        </div>
      )}

      <span className="absolute bottom-1 left-1.5 font-mono text-[9px] font-bold text-[#352A25]/80 bg-[#FFF9EF]/75 px-1 rounded">
        ▶ {caption}
      </span>
    </div>
  );
}

export function LandingPageClient() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Subtle parallax transforms
  const stripY = useTransform(scrollYProgress, [0, 1], [0, -55]);
  const camY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const starY = useTransform(scrollYProgress, [0, 1], [0, -35]);

  const [selectedSample, setSelectedSample] = useState<GallerySample | null>(null);

  return (
    <main className="flex-1">
      {/* ================= HERO SECTION ================= */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b-2 border-[#352A25] bg-[#F5EBD7] pt-10 pb-20 sm:pt-16 sm:pb-28"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Copy Column */}
          <div className="relative z-10 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border-2 border-[#352A25] bg-[#E8C66A] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#352A25] shadow-retro-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C83D36]" />
              Classic 80s–90s Photo Booth Experience
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="font-display text-4xl leading-[1.06] tracking-tight text-[#352A25] sm:text-6xl lg:text-7xl"
            >
              YOUR MOMENT,{" "}
              <span className="relative inline-block text-[#C83D36]">
                YOUR MEMORY.
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 320 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10C80 3 230 2 317 9"
                    stroke="#E8C66A"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[#352A25]/85 sm:text-xl"
            >
              Capture your favorite moments and turn them into timeless memories.
              Step behind the curtain, strike 3 or 4 retro poses, style with analog filters &amp; stickers, and download crisp film strips instantly.
            </motion.p>

            {/* Hero CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link href="/studio">
                <motion.span
                  whileHover={{ y: -3, x: -2 }}
                  whileTap={{ y: 2, x: 2 }}
                  className="inline-flex items-center gap-2.5 rounded-2xl border-2 border-[#352A25] bg-[#C83D36] px-7 py-4 font-mono text-sm font-bold uppercase tracking-wider text-[#FFF9EF] shadow-retro transition-colors hover:bg-[#b5332d]"
                >
                  <Camera className="h-5 w-5" />
                  START PHOTOBOOTH
                  <ArrowRight className="h-4 w-4" />
                </motion.span>
              </Link>

              <Link href="#gallery">
                <motion.span
                  whileHover={{ y: -3, x: -2 }}
                  whileTap={{ y: 2, x: 2 }}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#352A25] bg-[#FFF9EF] px-6 py-4 font-mono text-sm font-bold uppercase tracking-wider text-[#352A25] shadow-retro transition-colors hover:bg-[#E8C66A]"
                >
                  <ImageIcon className="h-4 w-4" />
                  EXPLORE GALLERY
                </motion.span>
              </Link>
            </motion.div>

            {/* Quick Fun Stats / Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.38, duration: 0.6 }}
              className="mt-10 flex flex-wrap items-center gap-5 font-mono text-xs font-bold text-[#352A25]/80"
            >
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-[#E8C66A] text-[#352A25]" />
                7 Retro Film Filters
              </span>
              <span className="flex items-center gap-1.5">
                <Film className="h-4 w-4 text-[#C83D36]" />
                3 Layouts &amp; Stickers
              </span>
              <span className="flex items-center gap-1.5">
                <Download className="h-4 w-4 text-[#352A25]" />
                Instant HD PNG Export
              </span>
            </motion.div>
          </div>

          {/* Right Visual Collage Column */}
          <div className="relative flex items-center justify-center lg:col-span-5">
            {/* Floating Decorative Elements with Parallax */}
            <motion.div
              style={{ y: starY }}
              className="pointer-events-none absolute -top-6 left-2 z-20 sm:left-6"
            >
              <FloatingRetroBadge delay={0.2} duration={4.5}>
                <RetroStarDoodle className="h-11 w-11" color="#E8C66A" />
              </FloatingRetroBadge>
            </motion.div>

            <motion.div
              style={{ y: camY }}
              className="pointer-events-none absolute -bottom-6 -left-2 z-20 sm:left-0"
            >
              <FloatingRetroBadge delay={0.5} duration={5}>
                <div className="rounded-2xl border-2 border-[#352A25] bg-[#FFF9EF] p-2.5 shadow-retro -rotate-6">
                  <VintageCameraIllustration className="h-20 w-24 sm:h-24 sm:w-28" />
                </div>
              </FloatingRetroBadge>
            </motion.div>

            {/* Sticker Badge Top Right */}
            <FloatingRetroBadge
              delay={0.8}
              duration={3.8}
              className="pointer-events-none absolute -right-1 top-10 z-20 sm:right-4"
            >
              <div className="rotate-12 rounded-full border-2 border-[#352A25] bg-[#DFA6A0] px-3.5 py-2 font-mono text-xs font-bold uppercase text-[#352A25] shadow-retro-sm">
                🍒 25¢ PER STRIP
              </div>
            </FloatingRetroBadge>

            {/* Hand-drawn arrow pointing to strip */}
            <div className="pointer-events-none absolute -left-8 top-1/2 hidden -translate-y-1/2 xl:block">
              <HandDrawnArrow />
            </div>

            {/* Tilted Hero Photo Strip */}
            <motion.div
              style={{ y: stripY }}
              initial={{ opacity: 0, rotate: 6, scale: 0.92 }}
              animate={{ opacity: 1, rotate: 3, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              whileHover={{ rotate: 0, scale: 1.02 }}
              className="relative z-10 w-64 sm:w-72 rounded-2xl border-[3px] border-[#352A25] bg-[#FFF9EF] p-4 shadow-retro-lg transition-transform"
            >
              {/* Decorative Washi Tape */}
              <div className="mx-auto -mt-7 mb-2 h-6 w-24 -rotate-2 border-2 border-[#352A25] bg-[#E8C66A]/90 shadow-sm" />

              <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] font-bold tracking-widest text-[#352A25]/70">
                <span>★ POTOYU</span>
                <span>NO. 1989</span>
              </div>

              <div className="space-y-3">
                <SamplePortraitGraphic
                  type="friends"
                  gradient="from-[#DFA6A0] to-[#F5EBD7]"
                  caption="01A"
                />
                <SamplePortraitGraphic
                  type="couple"
                  gradient="from-[#E8C66A] to-[#FFF9EF]"
                  caption="02A"
                />
                <SamplePortraitGraphic
                  type="party"
                  gradient="from-[#C83D36]/80 to-[#DFA6A0]"
                  caption="03A"
                />
              </div>

              <div className="mt-4 border-t-2 border-dashed border-[#352A25]/25 pt-3 text-center">
                <p className="font-hand text-2xl font-bold text-[#352A25]">
                  Best Weekend Ever! ★
                </p>
                <p className="font-mono text-[11px] font-bold tracking-widest text-[#C83D36]">
                  &lsquo;89 . 11 . 24
                </p>
              </div>

              {/* Strip Sticker Accents */}
              <span className="absolute -right-3 bottom-14 rotate-12 text-2xl drop-shadow">
                ✨
              </span>
              <span className="absolute -left-3 top-24 -rotate-12 text-2xl drop-shadow">
                🍒
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section
        id="how-it-works"
        className="border-b-2 border-[#352A25] bg-[#FFF9EF] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="mb-14 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end"
          >
            <div>
              <span className="inline-block rounded-full border-2 border-[#352A25] bg-[#F5EBD7] px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[#C83D36]">
                3 Simple Steps
              </span>
              <h2 className="mt-3 font-display text-3xl text-[#352A25] sm:text-5xl">
                How The Booth Works
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#352A25]/80 sm:text-base">
              No coins needed, no waiting for film development. Just step into your browser booth and let the nostalgia roll.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: idx * 0.12 }}
                  whileHover={{ y: -6, rotate: 0, scale: 1.02 }}
                  style={{ rotate: item.rotate }}
                  className={`relative rounded-3xl border-[3px] border-[#352A25] ${item.bg} p-7 shadow-retro transition-shadow hover:shadow-retro-lg`}
                >
                  <div className="mb-6 flex items-center justify-between">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#352A25] ${item.accent} shadow-retro-sm`}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="font-display text-4xl text-[#352A25]/25">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl text-[#352A25]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#352A25]/85">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FEATURED PHOTO STRIPS (GALLERY) ================= */}
      <section
        id="gallery"
        className="border-b-2 border-[#352A25] bg-[#F5EBD7] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="mb-14 text-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#352A25] bg-[#DFA6A0] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[#352A25]">
              <Film className="h-3.5 w-3.5" />
              Featured Photo Strips
            </span>
            <h2 className="mt-3 font-display text-3xl text-[#352A25] sm:text-5xl">
              Fresh Out Of The Booth
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#352A25]/80 sm:text-base">
              Click any sample strip to inspect the retro framing, color tones, and sticker combinations you can craft in our editor.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {GALLERY_SAMPLES.map((sample, idx) => (
              <motion.button
                key={sample.id}
                type="button"
                onClick={() => setSelectedSample(sample)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -8, rotate: 0, scale: 1.03 }}
                style={{
                  rotate: `${sample.rotation}deg`,
                  backgroundColor: sample.bgColor,
                }}
                className="group relative mx-auto w-full max-w-[290px] cursor-pointer rounded-2xl border-[3px] border-[#352A25] p-4 text-left shadow-retro transition-shadow hover:shadow-retro-lg"
              >
                {/* Pin Badge */}
                <div className="mx-auto -mt-6 mb-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#352A25] bg-[#C83D36] shadow-sm" />

                <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest opacity-70">
                  <span
                    style={{
                      color:
                        sample.bgColor === "#352A25" ? "#FFF9EF" : "#352A25",
                    }}
                  >
                    ★ POTOYU
                  </span>
                  <span
                    style={{
                      color:
                        sample.bgColor === "#352A25" ? "#E8C66A" : "#C83D36",
                    }}
                  >
                    {sample.date}
                  </span>
                </div>

                <div
                  className="space-y-2.5 rounded-xl p-1.5"
                  style={{
                    backgroundColor: sample.frameColor,
                    filter: sample.filterClass,
                  }}
                >
                  {sample.frames.map((frame) => (
                    <SamplePortraitGraphic
                      key={frame.caption}
                      type={frame.illustration}
                      gradient={frame.gradient}
                      caption={frame.caption}
                    />
                  ))}
                </div>

                <div className="mt-3 text-center">
                  <p
                    className="font-display text-lg"
                    style={{
                      color:
                        sample.bgColor === "#352A25" ? "#FFF9EF" : "#352A25",
                    }}
                  >
                    {sample.title}
                  </p>
                  <p
                    className="mt-0.5 font-mono text-[10px] font-bold uppercase tracking-wider opacity-75"
                    style={{
                      color:
                        sample.bgColor === "#352A25" ? "#F5EBD7" : "#352A25",
                    }}
                  >
                    {sample.subtitle}
                  </p>
                </div>

                {/* Decorative stickers */}
                <div className="mt-2 flex justify-center gap-2 text-base">
                  {sample.stickers.map((s, sIdx) => (
                    <span key={sIdx}>{s}</span>
                  ))}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= ABOUT OUR PHOTOBOOTH ================= */}
      <section
        id="about"
        className="border-b-2 border-[#352A25] bg-[#FFF9EF] py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Polaroid Stack Graphic */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="relative flex justify-center lg:col-span-5"
          >
            <div className="relative w-72 sm:w-80">
              <div className="absolute inset-0 -rotate-6 rounded-2xl border-[3px] border-[#352A25] bg-[#DFA6A0] shadow-retro" />
              <div className="relative rotate-3 rounded-2xl border-[3px] border-[#352A25] bg-[#F5EBD7] p-5 shadow-retro-lg">
                <div className="flex aspect-square items-center justify-center rounded-xl border-2 border-[#352A25] bg-[#E8C66A] p-6">
                  <VintageCameraIllustration className="h-40 w-44" />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="font-hand text-2xl font-bold text-[#352A25]">
                      Analog Soul, Digital Magic
                    </p>
                    <p className="font-mono text-[11px] font-bold uppercase text-[#C83D36]">
                      100% Client-Side Privacy
                    </p>
                  </div>
                  <RetroStarDoodle className="h-8 w-8" color="#C83D36" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Editorial Story */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <span className="inline-block rounded-full border-2 border-[#352A25] bg-[#E8C66A] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[#352A25]">
              About Our Photobooth
            </span>
            <h2 className="mt-4 font-display text-3xl text-[#352A25] sm:text-5xl">
              Built For Spontaneous Laughs &amp; Tangibles.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#352A25]/85 sm:text-lg">
              Remember squeezing into a velvet-curtained booth at the mall arcade, waiting eagerly by the metal chute for four warm photos to drop? We recreated that exact playful magic right inside your browser.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#352A25]/80">
              Every snapshot is captured locally on your device using HTML5 Camera &amp; Canvas APIs—meaning your photos never touch an external server. Customize colors, typography, film tones, and retro stickers freely before saving high-resolution keepsakes.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border-2 border-[#352A25] bg-[#F5EBD7] p-4 shadow-retro-sm">
                <Sliders className="mt-0.5 h-5 w-5 shrink-0 text-[#C83D36]" />
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase text-[#352A25]">
                    Real-Time Editor
                  </h4>
                  <p className="mt-1 text-xs text-[#352A25]/80">
                    Every filter, sticker, frame color, and caption updates live before export.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border-2 border-[#352A25] bg-[#F5EBD7] p-4 shadow-retro-sm">
                <Download className="mt-0.5 h-5 w-5 shrink-0 text-[#C83D36]" />
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase text-[#352A25]">
                    Crisp PNG Keepsakes
                  </h4>
                  <p className="mt-1 text-xs text-[#352A25]/80">
                    Download full photo strips or individual frames in crisp studio resolution.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= CALL TO ACTION ================= */}
      <section className="bg-[#C83D36] py-20 text-[#FFF9EF]">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="relative rounded-[2rem] border-[3px] border-[#352A25] bg-[#F5EBD7] px-6 py-12 text-[#352A25] shadow-retro-lg sm:px-12 sm:py-16"
          >
            <FloatingRetroBadge className="absolute -top-6 left-8 hidden sm:block">
              <RetroStarDoodle className="h-12 w-12" color="#E8C66A" />
            </FloatingRetroBadge>
            <FloatingRetroBadge delay={0.6} className="absolute -bottom-6 right-8 hidden sm:block">
              <div className="rounded-xl border-2 border-[#352A25] bg-[#DFA6A0] px-3 py-1 font-mono text-xs font-bold shadow-retro-sm">
                SAY CHEESE! ✌️
              </div>
            </FloatingRetroBadge>

            <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#C83D36]">
              The Curtain Is Open
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl">
              Ready To Make Some Memories?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-[#352A25]/80 sm:text-base">
              Grab a friend, pick your favorite filter, and step into the potoyu studio right now.
            </p>
            <div className="mt-8">
              <Link href="/studio">
                <motion.span
                  whileHover={{ y: -3, x: -2 }}
                  whileTap={{ y: 2, x: 2 }}
                  className="inline-flex items-center gap-3 rounded-2xl border-2 border-[#352A25] bg-[#E8C66A] px-8 py-4 font-mono text-sm font-bold uppercase tracking-wider text-[#352A25] shadow-retro transition-colors hover:bg-[#C83D36] hover:text-[#FFF9EF]"
                >
                  <Camera className="h-5 w-5" />
                  ENTER PHOTOBOOTH STUDIO
                  <ArrowRight className="h-4 w-4" />
                </motion.span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= GALLERY INSPECT MODAL ================= */}
      <AnimatePresence>
        {selectedSample && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSample(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#352A25]/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border-[3px] border-[#352A25] bg-[#FFF9EF] p-6 shadow-retro-lg"
            >
              <button
                type="button"
                onClick={() => setSelectedSample(null)}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#352A25] bg-[#F5EBD7] text-[#352A25] hover:bg-[#C83D36] hover:text-[#FFF9EF]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#C83D36]">
                Featured Strip Style
              </span>
              <h3 className="mt-1 font-display text-2xl text-[#352A25]">
                {selectedSample.title}
              </h3>
              <p className="font-mono text-xs text-[#352A25]/70">
                {selectedSample.subtitle} &bull; {selectedSample.date}
              </p>

              <div
                className="mx-auto mt-5 w-56 rounded-2xl border-2 border-[#352A25] p-3 shadow-retro-sm"
                style={{ backgroundColor: selectedSample.bgColor }}
              >
                <div
                  className="space-y-2 rounded-lg p-1.5"
                  style={{
                    backgroundColor: selectedSample.frameColor,
                    filter: selectedSample.filterClass,
                  }}
                >
                  {selectedSample.frames.map((frame) => (
                    <SamplePortraitGraphic
                      key={frame.caption}
                      type={frame.illustration}
                      gradient={frame.gradient}
                      caption={frame.caption}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Link href="/studio" className="w-full">
                  <span className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#352A25] bg-[#C83D36] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#FFF9EF] shadow-retro-sm hover:bg-[#b5332d]">
                    <Camera className="h-4 w-4" />
                    Try This Style In Studio
                  </span>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
