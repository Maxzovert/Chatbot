import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-orbitron)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        neon: {
          green: "#39ff14",
          purple: "#bf5fff",
        },
        surface: {
          DEFAULT: "#0a0a0c",
          raised: "#12121a",
          card: "#16161f",
        },
      },
      boxShadow: {
        glow: "0 0 20px rgba(57, 255, 20, 0.25)",
        "glow-purple": "0 0 24px rgba(191, 95, 255, 0.35)",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(57,255,20,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(57,255,20,0.04) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
    },
  },
  plugins: [],
};

export default config;
