"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Download,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { CapturedPhoto } from "@/types/photobooth";
import { triggerDownloadDataUrl } from "@/utils/canvasExporter";

interface PreviewStageProps {
  photos: CapturedPhoto[];
  onRetakeAll: () => void;
  onStartOver: () => void;
  onProceedToEditor: () => void;
  onNotify: (msg: string) => void;
}

export function PreviewStage({
  photos,
  onRetakeAll,
  onStartOver,
  onProceedToEditor,
  onNotify,
}: PreviewStageProps) {
  const handleDownloadIndividual = (photo: CapturedPhoto, index: number) => {
    triggerDownloadDataUrl(photo.dataUrl, `potoyu-frame-${index + 1}.png`);
    onNotify(`Frame #${index + 1} downloaded!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.4 }}
      className="mx-auto max-w-5xl"
    >
      <div className="rounded-[2rem] border-[3px] border-[#352A25] bg-[#FFF9EF] p-6 shadow-retro-lg sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b-2 border-dashed border-[#352A25]/25 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#352A25] bg-[#E8C66A] px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[#352A25]">
              <Sparkles className="h-3.5 w-3.5 text-[#C83D36]" />
              Photos Developed!
            </span>
            <h2 className="mt-3 font-display text-3xl text-[#352A25] sm:text-4xl">
              Check Your Snaps Before Styling
            </h2>
            <p className="mt-1 text-sm text-[#352A25]/80">
              Love your poses? Head into the Retro Editor to add film filters, frame colors, custom text, and stickers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRetakeAll}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#352A25] bg-[#F5EBD7] px-4 py-2.5 font-mono text-xs font-bold text-[#352A25] shadow-retro-sm hover:bg-[#DFA6A0]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retake Photos
            </button>
            <button
              type="button"
              onClick={onStartOver}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#352A25] bg-[#FFF9EF] px-4 py-2.5 font-mono text-xs font-bold text-[#C83D36] shadow-retro-sm hover:bg-[#F5EBD7]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Start Over
            </button>
          </div>
        </div>

        {/* Animated Grid Preview */}
        <div
          className={`mt-8 grid gap-6 ${
            photos.length === 3
              ? "grid-cols-1 sm:grid-cols-3"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {photos.map((photo, index) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.88, rotate: index % 2 === 0 ? -3 : 3 }}
              animate={{ opacity: 1, scale: 1, rotate: index % 2 === 0 ? -1.5 : 1.5 }}
              transition={{ delay: index * 0.1, type: "spring", stiffness: 220 }}
              whileHover={{ rotate: 0, scale: 1.03 }}
              className="group relative rounded-2xl border-2 border-[#352A25] bg-[#F5EBD7] p-3 shadow-retro"
            >
              <div className="overflow-hidden rounded-xl border-2 border-[#352A25] bg-[#352A25]">
                <img
                  src={photo.dataUrl}
                  alt={`Preview frame ${index + 1}`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#352A25]">
                  ▶ FRAME 0{index + 1}A
                </span>
                <button
                  type="button"
                  onClick={() => handleDownloadIndividual(photo, index)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#352A25] bg-[#FFF9EF] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#352A25] transition-colors hover:bg-[#E8C66A]"
                  title="Download single raw photo"
                >
                  <Download className="h-3 w-3" />
                  Save
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Proceed to Editor CTA */}
        <div className="mt-10 flex justify-center">
          <motion.button
            whileHover={{ y: -3, x: -2 }}
            whileTap={{ y: 2, x: 2 }}
            type="button"
            onClick={onProceedToEditor}
            className="inline-flex items-center gap-3 rounded-2xl border-2 border-[#352A25] bg-[#C83D36] px-8 py-4 font-mono text-sm font-bold uppercase tracking-wider text-[#FFF9EF] shadow-retro transition-colors hover:bg-[#b5332d]"
          >
            <Sparkles className="h-5 w-5" />
            Customize Photo Strip
            <ArrowRight className="h-5 w-5" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
