"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Download,
  Eye,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Palette,
  RotateCw,
  Sliders,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  X,
} from "lucide-react";
import {
  CUSTOM_FONTS,
  FRAME_BORDER_COLORS,
  RETRO_FILTERS,
  RETRO_STICKERS,
  STRIP_BG_COLORS,
} from "@/constants/photobooth";
import {
  CapturedPhoto,
  PlacedSticker,
  StickerTemplate,
  StripEditorConfig,
  StripLayout,
} from "@/types/photobooth";
import {
  renderPhotoStripToCanvas,
  renderSingleFilteredPhotoToDataUrl,
  triggerDownloadDataUrl,
} from "@/utils/canvasExporter";

interface EditorStageProps {
  photos: CapturedPhoto[];
  onBackToPreview: () => void;
  onStartOver: () => void;
  onNotify: (msg: string) => void;
}

export function EditorStage({
  photos,
  onBackToPreview,
  onStartOver,
  onNotify,
}: EditorStageProps) {
  const defaultLayout: StripLayout =
    photos.length === 3 ? "vertical-3" : "vertical-4";

  const [config, setConfig] = useState<StripEditorConfig>({
    filter: "vintage",
    layout: defaultLayout,
    bgColor: "#F5EBD7",
    frameColor: "#352A25",
    customText: "YOUR MOMENT, YOUR MEMORY",
    fontId: "retro-display",
    showDate: true,
    dateFormat: "retro-dot",
    stickers: [
      {
        uid: "default-star",
        templateId: "star",
        emoji: "★",
        label: "Retro Star",
        xPercent: 14,
        yPercent: 10,
        rotation: -12,
        scale: 1,
      },
      {
        uid: "default-cherry",
        templateId: "cherry",
        emoji: "🍒",
        label: "Cherries",
        xPercent: 86,
        yPercent: 90,
        rotation: 10,
        scale: 1,
      },
    ],
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [hdPreviewUrl, setHdPreviewUrl] = useState<string | null>(null);
  const [isExportingSingle, setIsExportingSingle] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<
    "filters" | "layout" | "style" | "stickers"
  >("filters");

  // Re-render live Canvas strip whenever config or photos change
  useEffect(() => {
    let active = true;
    const render = async () => {
      if (!canvasRef.current || photos.length === 0) return;
      setIsRendering(true);
      try {
        await renderPhotoStripToCanvas(canvasRef.current, photos, config);
      } catch (err) {
        console.error("Canvas render error:", err);
      } finally {
        if (active) setIsRendering(false);
      }
    };
    void render();
    return () => {
      active = false;
    };
  }, [config, photos]);

  // Add Sticker
  const handleAddSticker = (template: StickerTemplate) => {
    const offset = (Math.random() - 0.5) * 20;
    const newSticker: PlacedSticker = {
      uid: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      templateId: template.id,
      emoji: template.emoji,
      label: template.label,
      xPercent: Math.round(50 + offset),
      yPercent: Math.round(45 + offset),
      rotation: Math.round((Math.random() - 0.5) * 24),
      scale: 1,
    };
    setConfig((prev) => ({
      ...prev,
      stickers: [...prev.stickers, newSticker],
    }));
    onNotify(`${template.label} sticker added! Drag it on the strip.`);
  };

  // Drag Sticker on Preview Canvas
  const handleStickerPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    stickerUid: string
  ) => {
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;

    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const currentSticker = config.stickers.find((s) => s.uid === stickerUid);
    if (!currentSticker) return;

    const initialX = currentSticker.xPercent;
    const initialY = currentSticker.yPercent;

    const handleMove = (moveEvent: PointerEvent) => {
      const dxPercent = ((moveEvent.clientX - startX) / rect.width) * 100;
      const dyPercent = ((moveEvent.clientY - startY) / rect.height) * 100;

      const nextX = Math.max(5, Math.min(95, initialX + dxPercent));
      const nextY = Math.max(4, Math.min(96, initialY + dyPercent));

      setConfig((prev) => ({
        ...prev,
        stickers: prev.stickers.map((s) =>
          s.uid === stickerUid ? { ...s, xPercent: nextX, yPercent: nextY } : s
        ),
      }));
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const handleRemoveSticker = (uid: string) => {
    setConfig((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.uid !== uid),
    }));
  };

  const handleRotateSticker = (uid: string) => {
    setConfig((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.uid === uid ? { ...s, rotation: ((s.rotation + 15 + 180) % 360) - 180 } : s
      ),
    }));
  };

  const handleClearStickers = () => {
    setConfig((prev) => ({ ...prev, stickers: [] }));
    onNotify("All stickers cleared.");
  };

  // Export Full Strip PNG ("SAVE MY MEMORIES")
  const handleSaveMemories = useCallback(async () => {
    if (!canvasRef.current) return;
    await renderPhotoStripToCanvas(canvasRef.current, photos, config);
    const dataUrl = canvasRef.current.toDataURL("image/png", 1.0);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownloadDataUrl(dataUrl, `potoyu-memories-${stamp}.png`);
    onNotify("Memories saved as crisp PNG strip!");
  }, [config, onNotify, photos]);

  // High-Res Preview Modal
  const handleOpenHdPreview = useCallback(async () => {
    if (!canvasRef.current) return;
    await renderPhotoStripToCanvas(canvasRef.current, photos, config);
    const dataUrl = canvasRef.current.toDataURL("image/png", 1.0);
    setHdPreviewUrl(dataUrl);
  }, [config, photos]);

  // Download Single Filtered Photo
  const handleDownloadIndividualFiltered = async (
    photo: CapturedPhoto,
    index: number
  ) => {
    setIsExportingSingle(index);
    try {
      const filteredUrl = await renderSingleFilteredPhotoToDataUrl(
        photo,
        config.filter
      );
      triggerDownloadDataUrl(
        filteredUrl,
        `potoyu-frame-${index + 1}-${config.filter}.png`
      );
      onNotify(`Frame #${index + 1} (${config.filter}) downloaded!`);
    } catch {
      onNotify("Could not export individual photo.");
    } finally {
      setIsExportingSingle(null);
    }
  };

  const editorTabs = [
    { id: "filters" as const, label: "Filters", icon: Sliders },
    { id: "layout" as const, label: "Layout", icon: LayoutGrid },
    { id: "style" as const, label: "Style & Text", icon: Palette },
    { id: "stickers" as const, label: "Stickers", icon: Sticker },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4 }}
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
    >
      {/* LEFT: EDITOR CONTROLS PANEL */}
      <div className="order-2 flex flex-col gap-5 lg:order-1 lg:col-span-6">
        <div className="rounded-[2rem] border-[3px] border-[#352A25] bg-[#FFF9EF] p-5 shadow-retro-lg sm:p-6">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[#352A25]/20 pb-4">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#C83D36]">
                Photo Strip Editor
              </span>
              <h2 className="font-display text-2xl text-[#352A25] sm:text-3xl">
                Customize Your Keepsake
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackToPreview}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-[#352A25] bg-[#F5EBD7] px-3 py-1.5 font-mono text-xs font-bold text-[#352A25] hover:bg-[#E8C66A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button
                type="button"
                onClick={onStartOver}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-[#352A25] bg-[#FFF9EF] px-3 py-1.5 font-mono text-xs font-bold text-[#C83D36] hover:bg-[#F5EBD7]"
              >
                New Shoot
              </button>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {editorTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#352A25] px-3 py-2.5 font-mono text-xs font-bold transition-all ${
                    isActive
                      ? "bg-[#C83D36] text-[#FFF9EF] shadow-retro-sm -translate-y-0.5"
                      : "bg-[#F5EBD7] text-[#352A25] hover:bg-[#E8C66A]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB CONTENT */}
          <div className="mt-6 min-h-[280px]">
            {/* 1. FILTERS */}
            {activeTab === "filters" && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-3"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]/70">
                  Select Film Tone (Real-Time)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {RETRO_FILTERS.map((filter) => {
                    const active = config.filter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, filter: filter.id }))
                        }
                        className={`flex items-center gap-3 rounded-2xl border-2 border-[#352A25] p-3 text-left transition-all ${
                          active
                            ? "bg-[#E8C66A] shadow-retro-sm -translate-y-0.5"
                            : "bg-[#F5EBD7]/70 hover:bg-[#F5EBD7]"
                        }`}
                      >
                        <span
                          className="h-9 w-9 shrink-0 rounded-xl border-2 border-[#352A25]"
                          style={{
                            backgroundColor: filter.badgeColor,
                            filter: filter.cssFilter,
                          }}
                        />
                        <div>
                          <div className="font-mono text-xs font-bold uppercase text-[#352A25]">
                            {filter.label}
                          </div>
                          <div className="text-[11px] leading-tight text-[#352A25]/75">
                            {filter.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* 2. LAYOUT */}
            {activeTab === "layout" && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]/70">
                  Photo Strip Arrangement
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      id: "vertical-3" as StripLayout,
                      label: "Vertical 3 Frames",
                      sub: "Classic 3-Cut",
                    },
                    {
                      id: "vertical-4" as StripLayout,
                      label: "Vertical 4 Frames",
                      sub: "Tall Booth Strip",
                    },
                    {
                      id: "grid-2x2" as StripLayout,
                      label: "Grid 2x2",
                      sub: "Postcard Collage",
                    },
                  ].map((option) => {
                    const active = config.layout === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, layout: option.id }))
                        }
                        className={`flex flex-col items-center rounded-2xl border-2 border-[#352A25] p-4 text-center transition-all ${
                          active
                            ? "bg-[#E8C66A] shadow-retro-sm -translate-y-0.5"
                            : "bg-[#F5EBD7]/70 hover:bg-[#F5EBD7]"
                        }`}
                      >
                        {/* Mini Visual Layout Icon */}
                        <div className="mb-3 flex h-16 w-12 items-center justify-center rounded-lg border-2 border-[#352A25] bg-[#FFF9EF] p-1">
                          {option.id === "vertical-3" && (
                            <div className="flex h-full w-full flex-col gap-1">
                              <div className="flex-1 rounded-[2px] bg-[#C83D36]" />
                              <div className="flex-1 rounded-[2px] bg-[#C83D36]" />
                              <div className="flex-1 rounded-[2px] bg-[#C83D36]" />
                            </div>
                          )}
                          {option.id === "vertical-4" && (
                            <div className="flex h-full w-full flex-col gap-0.5">
                              <div className="flex-1 rounded-[1px] bg-[#352A25]" />
                              <div className="flex-1 rounded-[1px] bg-[#352A25]" />
                              <div className="flex-1 rounded-[1px] bg-[#352A25]" />
                              <div className="flex-1 rounded-[1px] bg-[#352A25]" />
                            </div>
                          )}
                          {option.id === "grid-2x2" && (
                            <div className="grid h-12 w-full grid-cols-2 gap-1">
                              <div className="rounded-[2px] bg-[#DFA6A0] border border-[#352A25]" />
                              <div className="rounded-[2px] bg-[#DFA6A0] border border-[#352A25]" />
                              <div className="rounded-[2px] bg-[#DFA6A0] border border-[#352A25]" />
                              <div className="rounded-[2px] bg-[#DFA6A0] border border-[#352A25]" />
                            </div>
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-[#352A25]">
                          {option.label}
                        </span>
                        <span className="mt-0.5 text-[11px] text-[#352A25]/70">
                          {option.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {photos.length === 3 && config.layout !== "vertical-3" && (
                  <p className="rounded-xl border-2 border-[#352A25] bg-[#DFA6A0]/35 px-3.5 py-2 font-mono text-[11px] text-[#352A25]">
                    Note: You captured 3 frames, so Frame #1 fills the 4th slot automatically in 4-slot layouts.
                  </p>
                )}
              </motion.div>
            )}

            {/* 3. STYLE, COLORS, TEXT & DATE */}
            {activeTab === "style" && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                {/* Strip Background Color */}
                <div>
                  <label className="mb-2 block font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]/75">
                    Strip Background Color
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {STRIP_BG_COLORS.map((color) => {
                      const active = config.bgColor === color.hex;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({ ...prev, bgColor: color.hex }))
                          }
                          title={color.label}
                          className={`h-9 w-9 rounded-full border-2 border-[#352A25] transition-transform ${
                            active
                              ? "scale-115 ring-2 ring-[#C83D36] ring-offset-2 ring-offset-[#FFF9EF]"
                              : "hover:scale-105"
                          }`}
                          style={{ backgroundColor: color.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Frame Border Color */}
                <div>
                  <label className="mb-2 block font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]/75">
                    Photo Frame Border Color
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {FRAME_BORDER_COLORS.map((color) => {
                      const active = config.frameColor === color.hex;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({
                              ...prev,
                              frameColor: color.hex,
                            }))
                          }
                          title={color.label}
                          className={`h-9 w-9 rounded-xl border-2 border-[#352A25] transition-transform ${
                            active
                              ? "scale-115 ring-2 ring-[#C83D36] ring-offset-2 ring-offset-[#FFF9EF]"
                              : "hover:scale-105"
                          }`}
                          style={{ backgroundColor: color.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Custom Text */}
                <div>
                  <label
                    htmlFor="custom-strip-text"
                    className="mb-1.5 flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]/75"
                  >
                    <Type className="h-3.5 w-3.5" />
                    Custom Strip Caption
                  </label>
                  <input
                    id="custom-strip-text"
                    type="text"
                    maxLength={32}
                    value={config.customText}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        customText: e.target.value,
                      }))
                    }
                    placeholder="Type your memory note..."
                    className="w-full rounded-xl border-2 border-[#352A25] bg-[#F5EBD7] px-3.5 py-2.5 text-sm font-semibold text-[#352A25] focus:bg-[#FFF9EF] focus:outline-none"
                  />
                </div>

                {/* Typography Selector */}
                <div>
                  <label className="mb-2 block font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]/75">
                    Caption Typography
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {CUSTOM_FONTS.map((font) => {
                      const active = config.fontId === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({ ...prev, fontId: font.id }))
                          }
                          className={`rounded-xl border-2 border-[#352A25] px-3 py-2 text-center text-xs transition-all ${
                            active
                              ? "bg-[#E8C66A] shadow-retro-sm"
                              : "bg-[#F5EBD7]/70 hover:bg-[#F5EBD7]"
                          } ${font.cssClass}`}
                        >
                          {font.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date Stamp Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#352A25] bg-[#F5EBD7] p-3.5">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#C83D36]" />
                    <span className="font-mono text-xs font-bold text-[#352A25]">
                      Bottom Date Stamp
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {config.showDate && (
                      <select
                        value={config.dateFormat}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            dateFormat: e.target.value as
                              | "retro-dot"
                              | "classic-month",
                          }))
                        }
                        className="rounded-lg border-2 border-[#352A25] bg-[#FFF9EF] px-2 py-1 font-mono text-[11px] font-bold text-[#352A25]"
                        aria-label="Date format"
                      >
                        <option value="retro-dot">&lsquo;YY . MM . DD</option>
                        <option value="classic-month">MMM DD, YYYY</option>
                      </select>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          showDate: !prev.showDate,
                        }))
                      }
                      className={`rounded-lg border-2 border-[#352A25] px-3 py-1 font-mono text-[11px] font-bold uppercase ${
                        config.showDate
                          ? "bg-[#C83D36] text-[#FFF9EF]"
                          : "bg-[#FFF9EF] text-[#352A25]"
                      }`}
                    >
                      {config.showDate ? "ON" : "OFF"}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 4. STICKERS */}
            {activeTab === "stickers" && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]/75">
                    Click To Add &bull; Drag On Strip
                  </p>
                  {config.stickers.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearStickers}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#352A25] bg-[#FFF9EF] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#C83D36] hover:bg-[#DFA6A0]/40"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear All
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
                  {RETRO_STICKERS.map((sticker) => (
                    <motion.button
                      key={sticker.id}
                      whileHover={{ scale: 1.08, rotate: -4 }}
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={() => handleAddSticker(sticker)}
                      className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#352A25] bg-[#F5EBD7] p-2.5 shadow-retro-sm transition-colors hover:bg-[#E8C66A]"
                      title={`Add ${sticker.label}`}
                    >
                      <span className="text-2xl leading-none">
                        {sticker.emoji}
                      </span>
                      <span className="mt-1 font-mono text-[9px] font-bold uppercase text-[#352A25]/80">
                        {sticker.label.split(" ")[0]}
                      </span>
                    </motion.button>
                  ))}
                </div>

                <p className="rounded-xl border-2 border-[#352A25]/25 bg-[#F5EBD7] px-3.5 py-2.5 font-mono text-[11px] text-[#352A25]/80">
                  Tip: Hover or tap any placed sticker on your strip preview to rotate or remove it.
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* DOWNLOAD INDIVIDUAL PHOTOS CARD */}
        <div className="rounded-3xl border-[3px] border-[#352A25] bg-[#FFF9EF] p-5 shadow-retro">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]">
              <ImageIcon className="h-4 w-4 text-[#C83D36]" />
              Download Individual Filtered Photos
            </span>
          </div>

          <div
            className={`grid gap-3 ${
              photos.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"
            }`}
          >
            {photos.map((photo, index) => {
              const filterDef =
                RETRO_FILTERS.find((f) => f.id === config.filter) ??
                RETRO_FILTERS[0];
              return (
                <button
                  key={photo.id}
                  type="button"
                  disabled={isExportingSingle === index}
                  onClick={() =>
                    void handleDownloadIndividualFiltered(photo, index)
                  }
                  className="group relative overflow-hidden rounded-xl border-2 border-[#352A25] bg-[#352A25] shadow-retro-sm"
                >
                  <img
                    src={photo.dataUrl}
                    alt={`Individual filtered frame ${index + 1}`}
                    className="aspect-[4/3] w-full object-cover transition-transform group-hover:scale-105"
                    style={{ filter: filterDef.cssFilter }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-[#352A25]/60 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#FFF9EF] bg-[#C83D36] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#FFF9EF]">
                      <Download className="h-3 w-3" />
                      {isExportingSingle === index ? "..." : `#${index + 1}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT: LIVE CANVAS PREVIEW & EXPORT */}
      <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-6">
        <div className="w-full max-w-xl rounded-[2rem] border-[3px] border-[#352A25] bg-[#FFF9EF] p-5 shadow-retro-lg sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#352A25]">
              <Sparkles className="h-4 w-4 text-[#C83D36]" />
              Live Strip Preview
            </span>
            <button
              type="button"
              onClick={() => void handleOpenHdPreview()}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#352A25] bg-[#F5EBD7] px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#352A25] transition-colors hover:bg-[#E8C66A]"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview HD
            </button>
          </div>

          {/* Canvas Frame Container */}
          <div className="relative flex items-center justify-center rounded-2xl border-2 border-dashed border-[#352A25]/35 bg-[#F5EBD7] p-4 sm:p-6">
            <div className="relative inline-block">
              <canvas
                ref={canvasRef}
                className="max-h-[66vh] w-auto rounded-sm shadow-retro-lg"
              />

              {/* Interactive Draggable Sticker Handles */}
              {config.stickers.map((sticker) => (
                <div
                  key={sticker.uid}
                  onPointerDown={(e) => handleStickerPointerDown(e, sticker.uid)}
                  style={{
                    left: `${sticker.xPercent}%`,
                    top: `${sticker.yPercent}%`,
                    transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
                  }}
                  className="group absolute z-20 flex h-11 w-11 cursor-grab touch-none items-center justify-center rounded-full border-2 border-transparent transition-colors hover:border-[#C83D36] hover:bg-[#FFF9EF]/45 active:cursor-grabbing"
                  title="Drag to move sticker"
                >
                  {/* Transparent hitbox over the canvas-rendered sticker */}
                  <span className="sr-only">{sticker.label}</span>

                  {/* Hover Mini Action Controls */}
                  <div className="pointer-events-auto absolute -top-7 left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-[#352A25] bg-[#FFF9EF] px-1.5 py-0.5 shadow-sm group-hover:flex">
                    <button
                      type="button"
                      onClick={() => handleRotateSticker(sticker.uid)}
                      className="rounded-full p-0.5 text-[#352A25] hover:text-[#C83D36]"
                      title="Rotate sticker"
                    >
                      <RotateCw className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSticker(sticker.uid)}
                      className="rounded-full p-0.5 text-[#C83D36] hover:bg-[#DFA6A0]/40"
                      title="Remove sticker"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {isRendering && (
              <span className="absolute bottom-2 right-3 rounded-full border border-[#352A25] bg-[#FFF9EF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#352A25]">
                Rendering...
              </span>
            )}
          </div>

          {/* Primary Save Button */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <motion.button
              whileHover={{ y: -2, x: -1 }}
              whileTap={{ y: 2, x: 1 }}
              type="button"
              onClick={() => void handleSaveMemories()}
              className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-2xl border-2 border-[#352A25] bg-[#C83D36] px-6 py-4 font-mono text-sm font-bold uppercase tracking-wider text-[#FFF9EF] shadow-retro transition-colors hover:bg-[#b5332d]"
            >
              <Heart className="h-4 w-4 fill-[#E8C66A] text-[#E8C66A]" />
              SAVE MY MEMORIES
              <Download className="h-4 w-4" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* HIGH-RESOLUTION PREVIEW MODAL */}
      <AnimatePresence>
        {hdPreviewUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHdPreviewUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#352A25]/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 16 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-xl flex-col items-center rounded-3xl border-[3px] border-[#352A25] bg-[#FFF9EF] p-5 shadow-retro-lg"
            >
              <div className="mb-3 flex w-full items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C83D36]">
                    High-Resolution Output
                  </span>
                  <h3 className="font-display text-xl text-[#352A25]">
                    Final Photo Strip Preview
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setHdPreviewUrl(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#352A25] bg-[#F5EBD7] text-[#352A25] hover:bg-[#C83D36] hover:text-[#FFF9EF]"
                  aria-label="Close HD preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-y-auto rounded-2xl border-2 border-[#352A25] bg-[#F5EBD7] p-4">
                <img
                  src={hdPreviewUrl}
                  alt="High resolution final photo strip"
                  className="max-h-[65vh] w-auto rounded-sm shadow-retro"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  const stamp = new Date().toISOString().slice(0, 10);
                  triggerDownloadDataUrl(
                    hdPreviewUrl,
                    `potoyu-memories-${stamp}.png`
                  );
                  onNotify("High-resolution PNG strip downloaded!");
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#352A25] bg-[#E8C66A] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#352A25] shadow-retro-sm hover:bg-[#C83D36] hover:text-[#FFF9EF]"
              >
                <Download className="h-4 w-4" />
                SAVE MY MEMORIES (PNG)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
