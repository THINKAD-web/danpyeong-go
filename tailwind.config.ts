import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1a1a2e",
        paper: "#fdfcf7",
        app: "#f6f5ef", // 폰 앱 화면 바탕 — 흰 목록이 떠 보이도록 종이색보다 한 톤 진하게
        brand: "#3d5af1",
        brandink: "#22227a",
        coral: "#ff6b6b",
        mint: "#22c55e",
        sun: "#fbbf24",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
