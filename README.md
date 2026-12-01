# potoyu. — Retro 80s–90s Online Photobooth

A nostalgic, playful, and modern **Retro Photobooth** web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, **HTML5 MediaDevices API**, and **Canvas API**.

## Features

- **Retro Visual Identity**: Vintage Cream (`#F5EBD7`), Cherry Red (`#C83D36`), Dusty Pink (`#DFA6A0`), Dark Brown (`#352A25`), Warm White (`#FFF9EF`), and Muted Yellow (`#E8C66A`) with film grain, paper dot textures, retro stickers, and hand-drawn SVG doodles.
- **Interactive Landing Page (`/`)**: Minimalist cream navbar, parallax retro hero section (`"YOUR MOMENT, YOUR MEMORY."`), How It Works, Featured Photo Strips gallery modal, About section, and Call To Action.
- **Photobooth Studio (`/studio`)**:
  - **Camera Setup**: Real webcam access (`getUserMedia`), multi-camera device selector, Start Camera, Switch Camera, Mirror Camera toggle, error/loading/empty states, and automatic `MediaStream` cleanup when leaving the studio.
  - **Photo Session**: 3 or 4 frame strip selector, animated `3.. 2.. 1..` countdown with Web Audio sound effects, flash + shutter animations, session progress bar, individual or full Retake, and Start Over.
  - **Photo Preview**: Animated photo grid to inspect and save raw snaps before entering the editor.
  - **Photo Editor**: 7 live filters (*Original, Vintage, Black & White, Sepia, Warm, Retro Film, Soft Pink*), 3 layouts (*Vertical 3 Frames, Vertical 4 Frames, Grid 2x2*), customizable strip background & frame colors, custom caption text, 4 typography choices, bottom date stamp toggle & format, and interactive draggable/rotatable decorative stickers.
  - **Download & Export**: Pixel-accurate high-resolution PNG export (`SAVE MY MEMORIES`), HD Preview Modal, and individual filtered photo downloads.

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser and allow camera access to start taking photos.
