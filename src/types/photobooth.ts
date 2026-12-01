export type FilterId =
  | "original"
  | "vintage"
  | "bw"
  | "sepia"
  | "warm"
  | "retro-film"
  | "soft-pink";

export type StripLayout = "vertical-3" | "vertical-4" | "grid-2x2";

export type CustomFontId = "retro-display" | "modern-sans" | "handwritten" | "typewriter";

export type FrameCount = 3 | 4;

export type StudioStage = "capture" | "preview" | "editor";

export interface FilterDefinition {
  id: FilterId;
  label: string;
  description: string;
  cssFilter: string;
  overlayColor?: string;
  overlayBlend?: GlobalCompositeOperation;
  badgeColor: string;
}

export interface ColorOption {
  id: string;
  label: string;
  hex: string;
  isDark: boolean;
}

export interface StickerTemplate {
  id: string;
  label: string;
  emoji: string;
  accent: string;
  category: "retro" | "cute" | "sparkle";
}

export interface PlacedSticker {
  uid: string;
  templateId: string;
  emoji: string;
  label: string;
  xPercent: number; // 0 to 100
  yPercent: number; // 0 to 100
  rotation: number; // -25 to 25 degrees
  scale: number; // 0.8 to 1.5
}

export interface StripEditorConfig {
  filter: FilterId;
  layout: StripLayout;
  bgColor: string;
  frameColor: string;
  customText: string;
  fontId: CustomFontId;
  showDate: boolean;
  dateFormat: "retro-dot" | "classic-month";
  stickers: PlacedSticker[];
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  timestamp: number;
}

export interface FontOption {
  id: CustomFontId;
  label: string;
  cssClass: string;
  canvasFont: string;
}

export interface GallerySample {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  bgColor: string;
  frameColor: string;
  filterClass: string;
  rotation: number;
  stickers: string[];
  frames: {
    caption: string;
    gradient: string;
    illustration: "couple" | "friends" | "solo" | "party";
  }[];
}
