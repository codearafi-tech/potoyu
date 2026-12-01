"use client";

import { motion } from "framer-motion";

export function VintageCameraIllustration({
  className = "w-28 h-28",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 160 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Camera Shadow */}
      <rect
        x="16"
        y="30"
        width="132"
        height="88"
        rx="18"
        fill="#352A25"
      />
      {/* Camera Body */}
      <rect
        x="10"
        y="24"
        width="132"
        height="88"
        rx="18"
        fill="#FFF9EF"
        stroke="#352A25"
        strokeWidth="4"
      />
      {/* Top Vintage Stripe */}
      <path
        d="M12 48H140V38C140 30.268 133.732 24 126 24H26C18.268 24 12 30.268 12 38V48Z"
        fill="#E8C66A"
        stroke="#352A25"
        strokeWidth="3.5"
      />
      {/* Shutter Button */}
      <rect
        x="26"
        y="12"
        width="24"
        height="12"
        rx="4"
        fill="#C83D36"
        stroke="#352A25"
        strokeWidth="3.5"
      />
      {/* Flash Unit */}
      <rect
        x="98"
        y="30"
        width="28"
        height="14"
        rx="4"
        fill="#FFF9EF"
        stroke="#352A25"
        strokeWidth="3"
      />
      <path
        d="M106 33L110 41M118 33L114 41"
        stroke="#C83D36"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Rainbow Stripes */}
      <rect x="14" y="64" width="32" height="6" fill="#C83D36" />
      <rect x="14" y="70" width="32" height="6" fill="#E8C66A" />
      <rect x="14" y="76" width="32" height="6" fill="#DFA6A0" />

      {/* Main Lens Outer Ring */}
      <circle
        cx="78"
        cy="74"
        r="28"
        fill="#352A25"
        stroke="#352A25"
        strokeWidth="4"
      />
      {/* Lens Inner Chrome */}
      <circle
        cx="78"
        cy="74"
        r="21"
        fill="#F5EBD7"
        stroke="#352A25"
        strokeWidth="3"
      />
      {/* Lens Glass */}
      <circle cx="78" cy="74" r="14" fill="#352A25" />
      {/* Lens Reflections */}
      <circle cx="73" cy="69" r="4" fill="#FFF9EF" />
      <circle cx="84" cy="79" r="2" fill="#DFA6A0" />
      {/* Viewfinder */}
      <rect
        x="26"
        y="30"
        width="18"
        height="12"
        rx="3"
        fill="#352A25"
      />
    </svg>
  );
}

export function RetroStarDoodle({
  className = "w-8 h-8",
  color = "#E8C66A",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 3L28.8 18.2L44 23L28.8 27.8L24 43L19.2 27.8L4 23L19.2 18.2L24 3Z"
        fill={color}
        stroke="#352A25"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HandDrawnArrow({ className = "w-16 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 34C22 14 48 12 70 22"
        stroke="#352A25"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="5 5"
      />
      <path
        d="M60 12L72 22.5L58 29"
        stroke="#C83D36"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FloatingRetroBadge({
  children,
  className = "",
  delay = 0,
  duration = 4,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.div
      animate={{
        y: [0, -10, 0],
        rotate: [-2, 2, -2],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
