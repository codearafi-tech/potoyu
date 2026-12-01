import { CUSTOM_FONTS, RETRO_FILTERS } from "@/constants/photobooth";
import { CapturedPhoto, FilterId, StripEditorConfig } from "@/types/photobooth";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function isColorDark(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function formatStripDate(format: "retro-dot" | "classic-month"): string {
  const now = new Date();
  if (format === "retro-dot") {
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `'${yy} . ${mm} . ${dd}`;
  }
  return now
    .toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    })
    .toUpperCase();
}

function drawCoverPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  filterId: FilterId,
  frameColor: string
): void {
  const filterDef = RETRO_FILTERS.find((f) => f.id === filterId) ?? RETRO_FILTERS[0];

  // Outer frame border
  ctx.save();
  ctx.fillStyle = frameColor;
  drawRoundedRect(ctx, x - 6, y - 6, w + 12, h + 12, radius + 4);
  ctx.fill();
  ctx.restore();

  // Clipped image
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.filter = filterDef.cssFilter;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);

  // Subtle retro overlay tint if specified
  if (filterDef.overlayColor) {
    ctx.filter = "none";
    ctx.globalCompositeOperation = filterDef.overlayBlend ?? "soft-light";
    ctx.fillStyle = filterDef.overlayColor;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

export async function renderSingleFilteredPhotoToDataUrl(
  photo: CapturedPhoto,
  filterId: FilterId
): Promise<string> {
  const img = await loadImage(photo.dataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context not available");

  const filterDef = RETRO_FILTERS.find((f) => f.id === filterId) ?? RETRO_FILTERS[0];
  ctx.filter = filterDef.cssFilter;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  if (filterDef.overlayColor) {
    ctx.filter = "none";
    ctx.globalCompositeOperation = filterDef.overlayBlend ?? "soft-light";
    ctx.fillStyle = filterDef.overlayColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  return canvas.toDataURL("image/png", 1.0);
}

export async function renderPhotoStripToCanvas(
  canvas: HTMLCanvasElement,
  photos: CapturedPhoto[],
  config: StripEditorConfig
): Promise<void> {
  if (photos.length === 0) return;

  const loadedImages = await Promise.all(photos.map((p) => loadImage(p.dataUrl)));

  const margin = 44;
  const gap = 26;
  const headerHeight = 68;
  const footerHeight = 140;

  let canvasW = 640;
  let canvasH = 1600;
  let photoW = 0;
  let photoH = 0;

  if (config.layout === "vertical-3") {
    canvasW = 640;
    photoW = canvasW - margin * 2;
    photoH = Math.round(photoW * 0.75);
    canvasH = margin * 2 + headerHeight + photoH * 3 + gap * 2 + footerHeight;
  } else if (config.layout === "vertical-4") {
    canvasW = 640;
    photoW = canvasW - margin * 2;
    photoH = Math.round(photoW * 0.75);
    canvasH = margin * 2 + headerHeight + photoH * 4 + gap * 3 + footerHeight;
  } else {
    // grid-2x2
    canvasW = 1040;
    photoW = (canvasW - margin * 2 - gap) / 2;
    photoH = Math.round(photoW * 0.75);
    canvasH = margin * 2 + headerHeight + photoH * 2 + gap + footerHeight;
  }

  canvas.width = canvasW;
  canvas.height = canvasH;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  // Wait for custom fonts if available
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // 1. Background
  ctx.fillStyle = config.bgColor;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Subtle retro paper grain dots
  const darkBg = isColorDark(config.bgColor);
  ctx.save();
  ctx.fillStyle = darkBg ? "rgba(255, 249, 239, 0.04)" : "rgba(53, 42, 37, 0.04)";
  for (let gx = 12; gx < canvasW; gx += 22) {
    for (let gy = 12; gy < canvasH; gy += 22) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }
  ctx.restore();

  // Outer retro border
  ctx.save();
  ctx.strokeStyle = darkBg ? "rgba(255, 249, 239, 0.25)" : "rgba(53, 42, 37, 0.18)";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, canvasW - 20, canvasH - 20);
  ctx.restore();

  const textPrimary = darkBg ? "#FFF9EF" : "#352A25";
  const textAccent = darkBg ? "#E8C66A" : "#C83D36";
  const textMuted = darkBg ? "rgba(255, 249, 239, 0.7)" : "rgba(53, 42, 37, 0.65)";

  // 2. Retro Header Stamp
  ctx.save();
  ctx.font = "700 15px 'Space Mono', monospace";
  ctx.fillStyle = textMuted;
  ctx.textAlign = "center";
  ctx.fillText("★  POTOYU RETRO BOOTH  •  80s-90s  ★", canvasW / 2, margin + 26);
  ctx.restore();

  // 3. Draw Photos
  const cornerRadius = 10;
  if (config.layout === "vertical-3") {
    const targetImages = loadedImages.slice(0, 3);
    targetImages.forEach((img, index) => {
      const py = margin + headerHeight + index * (photoH + gap);
      drawCoverPhoto(ctx, img, margin, py, photoW, photoH, cornerRadius, config.filter, config.frameColor);
    });
  } else if (config.layout === "vertical-4") {
    for (let i = 0; i < 4; i++) {
      const img = loadedImages[i] ?? loadedImages[i % loadedImages.length];
      const py = margin + headerHeight + i * (photoH + gap);
      drawCoverPhoto(ctx, img, margin, py, photoW, photoH, cornerRadius, config.filter, config.frameColor);
    }
  } else {
    // grid-2x2
    const slots = [
      { x: margin, y: margin + headerHeight },
      { x: margin + photoW + gap, y: margin + headerHeight },
      { x: margin, y: margin + headerHeight + photoH + gap },
      { x: margin + photoW + gap, y: margin + headerHeight + photoH + gap },
    ];
    for (let i = 0; i < 4; i++) {
      const img = loadedImages[i] ?? loadedImages[i % loadedImages.length];
      drawCoverPhoto(ctx, img, slots[i].x, slots[i].y, photoW, photoH, cornerRadius, config.filter, config.frameColor);
    }
  }

  // 4. Footer Custom Text & Date
  const footerStartY = canvasH - margin - 62;
  const fontDef = CUSTOM_FONTS.find((f) => f.id === config.fontId) ?? CUSTOM_FONTS[0];

  ctx.save();
  ctx.font = fontDef.canvasFont;
  ctx.fillStyle = textPrimary;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(config.customText.trim() || "YOUR MOMENT, YOUR MEMORY", canvasW / 2, footerStartY);

  if (config.showDate) {
    ctx.font = "700 17px 'Space Mono', monospace";
    ctx.fillStyle = textAccent;
    ctx.fillText(formatStripDate(config.dateFormat), canvasW / 2, footerStartY + 42);
  }
  ctx.restore();

  // 5. Render Placed Stickers on top
  config.stickers.forEach((sticker) => {
    ctx.save();
    const sx = (sticker.xPercent / 100) * canvasW;
    const sy = (sticker.yPercent / 100) * canvasH;
    const baseSize = config.layout === "grid-2x2" ? 56 : 48;
    const finalSize = Math.round(baseSize * sticker.scale);

    ctx.translate(sx, sy);
    ctx.rotate((sticker.rotation * Math.PI) / 180);

    // Subtle sticker paper shadow
    ctx.shadowColor = "rgba(53, 42, 37, 0.25)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 3;

    ctx.font = `${finalSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(sticker.emoji, 0, 0);
    ctx.restore();
  });
}

export function triggerDownloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
