import {
  ColorOption,
  FilterDefinition,
  FontOption,
  GallerySample,
  StickerTemplate,
} from "@/types/photobooth";

export const RETRO_FILTERS: FilterDefinition[] = [
  {
    id: "original",
    label: "Original",
    description: "True-to-life crisp studio lighting",
    cssFilter: "none",
    badgeColor: "#FFF9EF",
  },
  {
    id: "vintage",
    label: "Vintage",
    description: "80s warm fade & nostalgic highlights",
    cssFilter: "sepia(24%) contrast(106%) brightness(103%) saturate(114%)",
    overlayColor: "rgba(232, 198, 106, 0.10)",
    overlayBlend: "soft-light",
    badgeColor: "#F5EBD7",
  },
  {
    id: "bw",
    label: "Black & White",
    description: "Classic high-contrast monochrome booth",
    cssFilter: "grayscale(100%) contrast(122%) brightness(102%)",
    badgeColor: "#352A25",
  },
  {
    id: "sepia",
    label: "Sepia",
    description: "Rich antique darkroom tone",
    cssFilter: "sepia(82%) contrast(104%) brightness(97%) saturate(110%)",
    badgeColor: "#D8B994",
  },
  {
    id: "warm",
    label: "Warm",
    description: "Golden sunset glow & cozy tones",
    cssFilter: "sepia(28%) saturate(132%) contrast(105%) brightness(105%) hue-rotate(-6deg)",
    overlayColor: "rgba(200, 61, 54, 0.06)",
    overlayBlend: "screen",
    badgeColor: "#E8C66A",
  },
  {
    id: "retro-film",
    label: "Retro Film",
    description: "90s 35mm analog color shift & punch",
    cssFilter: "contrast(114%) saturate(126%) sepia(18%) brightness(98%) hue-rotate(4deg)",
    overlayColor: "rgba(53, 42, 37, 0.08)",
    overlayBlend: "multiply",
    badgeColor: "#C83D36",
  },
  {
    id: "soft-pink",
    label: "Soft Pink",
    description: "Dreamy dusty-rose pastel glow",
    cssFilter: "brightness(109%) contrast(94%) saturate(118%) hue-rotate(-10deg)",
    overlayColor: "rgba(223, 166, 160, 0.22)",
    overlayBlend: "soft-light",
    badgeColor: "#DFA6A0",
  },
];

export const STRIP_BG_COLORS: ColorOption[] = [
  { id: "cream", label: "Vintage Cream", hex: "#F5EBD7", isDark: false },
  { id: "warm-white", label: "Warm White", hex: "#FFF9EF", isDark: false },
  { id: "cherry", label: "Cherry Red", hex: "#C83D36", isDark: true },
  { id: "dusty-pink", label: "Dusty Pink", hex: "#DFA6A0", isDark: false },
  { id: "muted-yellow", label: "Muted Yellow", hex: "#E8C66A", isDark: false },
  { id: "dark-brown", label: "Dark Brown", hex: "#352A25", isDark: true },
];

export const FRAME_BORDER_COLORS: ColorOption[] = [
  { id: "dark-brown", label: "Dark Brown", hex: "#352A25", isDark: true },
  { id: "warm-white", label: "Warm White", hex: "#FFF9EF", isDark: false },
  { id: "cherry", label: "Cherry Red", hex: "#C83D36", isDark: true },
  { id: "muted-yellow", label: "Muted Yellow", hex: "#E8C66A", isDark: false },
  { id: "dusty-pink", label: "Dusty Pink", hex: "#DFA6A0", isDark: false },
  { id: "cream", label: "Vintage Cream", hex: "#F5EBD7", isDark: false },
];

export const CUSTOM_FONTS: FontOption[] = [
  {
    id: "retro-display",
    label: "Retro Bold",
    cssClass: "font-display",
    canvasFont: "700 28px Shrikhand, Georgia, serif",
  },
  {
    id: "modern-sans",
    label: "Clean Sans",
    cssClass: "font-sans",
    canvasFont: "700 24px 'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    id: "handwritten",
    label: "Handwritten",
    cssClass: "font-hand",
    canvasFont: "700 32px Caveat, cursive",
  },
  {
    id: "typewriter",
    label: "Typewriter",
    cssClass: "font-mono",
    canvasFont: "700 21px 'Space Mono', monospace",
  },
];

export const RETRO_STICKERS: StickerTemplate[] = [
  { id: "star", label: "Retro Star", emoji: "★", accent: "#E8C66A", category: "sparkle" },
  { id: "sparkle", label: "Sparkle", emoji: "✦", accent: "#C83D36", category: "sparkle" },
  { id: "cherry", label: "Cherries", emoji: "🍒", accent: "#C83D36", category: "retro" },
  { id: "heart", label: "Retro Heart", emoji: "♥", accent: "#C83D36", category: "cute" },
  { id: "camera", label: "35mm Cam", emoji: "📷", accent: "#352A25", category: "retro" },
  { id: "film", label: "Film Roll", emoji: "🎞️", accent: "#352A25", category: "retro" },
  { id: "flower", label: "Daisy", emoji: "🌼", accent: "#E8C66A", category: "cute" },
  { id: "peace", label: "Peace", emoji: "✌️", accent: "#DFA6A0", category: "retro" },
  { id: "bow", label: "Ribbon", emoji: "🎀", accent: "#DFA6A0", category: "cute" },
  { id: "lightning", label: "Zap", emoji: "⚡", accent: "#E8C66A", category: "sparkle" },
  { id: "smile", label: "Groovy", emoji: "☺", accent: "#352A25", category: "cute" },
  { id: "kiss", label: "Lipstick", emoji: "💋", accent: "#C83D36", category: "cute" },
];

export const GALLERY_SAMPLES: GallerySample[] = [
  {
    id: "sample-1",
    title: "SATURDAY ARCADE",
    subtitle: "Retro Film • 4-Cut Strip",
    date: "1989.11.24",
    bgColor: "#F5EBD7",
    frameColor: "#352A25",
    filterClass: "sepia(22%) contrast(108%)",
    rotation: -3,
    stickers: ["★", "🍒", "✦"],
    frames: [
      { caption: "01A", gradient: "from-[#DFA6A0] to-[#C83D36]", illustration: "friends" },
      { caption: "02A", gradient: "from-[#E8C66A] to-[#DFA6A0]", illustration: "couple" },
      { caption: "03A", gradient: "from-[#F5EBD7] to-[#E8C66A]", illustration: "party" },
    ],
  },
  {
    id: "sample-2",
    title: "CHERRY DINER NIGHTS",
    subtitle: "Soft Pink • Classic Strip",
    date: "1994.07.12",
    bgColor: "#DFA6A0",
    frameColor: "#FFF9EF",
    filterClass: "brightness(106%) saturate(112%)",
    rotation: 2.5,
    stickers: ["♥", "🎀", "💋"],
    frames: [
      { caption: "01A", gradient: "from-[#FFF9EF] to-[#DFA6A0]", illustration: "solo" },
      { caption: "02A", gradient: "from-[#C83D36] to-[#352A25]", illustration: "friends" },
      { caption: "03A", gradient: "from-[#E8C66A] to-[#C83D36]", illustration: "couple" },
    ],
  },
  {
    id: "sample-3",
    title: "MIDNIGHT VINYL CLUB",
    subtitle: "Black & White • Noir",
    date: "1991.02.08",
    bgColor: "#352A25",
    frameColor: "#E8C66A",
    filterClass: "grayscale(100%) contrast(120%)",
    rotation: -2,
    stickers: ["⚡", "★", "📷"],
    frames: [
      { caption: "01A", gradient: "from-[#5A4B43] to-[#352A25]", illustration: "party" },
      { caption: "02A", gradient: "from-[#7D6C63] to-[#352A25]", illustration: "solo" },
      { caption: "03A", gradient: "from-[#4A3D37] to-[#1E1714]", illustration: "friends" },
    ],
  },
];
