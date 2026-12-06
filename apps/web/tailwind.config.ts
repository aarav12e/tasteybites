import typography from "@tailwindcss/typography";
import daisyui from "daisyui";
import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./data/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-playfair)", "serif"],
        body: ["var(--font-poppins)", "sans-serif"],
        accent: ["var(--font-caveat)", "cursive"],
        prose: ["var(--font-lora)", "serif"],
      },
    },
  },
  plugins: [typography, daisyui],
  daisyui: {
    themes: [
      {
        tasteiy: {
          primary: "#E9A21B",
          "primary-content": "#3B2416",
          secondary: "#C2391D",
          "secondary-content": "#FFFFFF",
          accent: "#4F7F3A",
          "accent-content": "#FFFFFF",
          neutral: "#3B2416",
          "neutral-content": "#FFF8EC",
          "base-100": "#FFF8EC",
          "base-200": "#F6E8D0",
          "base-300": "#E6CFA8",
          "base-content": "#3B2416",
          info: "#3A86A8",
          success: "#4F7F3A",
          warning: "#F2B134",
          error: "#B3261E",
          "--rounded-box": "1rem",
          "--rounded-btn": "0.75rem",
        },
      },
    ],
  },
} satisfies Config;
