import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vintage: {
          cream: "#F5EBD7",
          cherry: "#C83D36",
          pink: "#DFA6A0",
          brown: "#352A25",
          white: "#FFF9EF",
          yellow: "#E8C66A",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        hand: ["var(--font-hand)", "cursive"],
      },
      boxShadow: {
        retro: "4px 4px 0px #352A25",
        "retro-sm": "2px 2px 0px #352A25",
        "retro-lg": "8px 8px 0px #352A25",
      },
    },
  },
  plugins: [],
};

export default config;
