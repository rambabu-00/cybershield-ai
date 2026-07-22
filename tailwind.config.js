/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#0B0F14", // primary background
          900: "#0F151C", // page background alt
          850: "#131A22", // surface
          800: "#1A222C", // elevated surface
          700: "#232D39", // borders
        },
        ink: {
          100: "#E7ECF2", // primary text
          300: "#A8B4C2", // secondary text
          500: "#6B7686", // muted text
        },
        trust: {
          DEFAULT: "#2DD4BF", // teal - safe/trust
          dim: "#134E4A",
        },
        caution: {
          DEFAULT: "#F5A524", // amber - suspicious
          dim: "#5C3D0A",
        },
        threat: {
          DEFAULT: "#EF4444", // red - phishing/danger
          dim: "#5C1414",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glow: "0 0 24px -4px rgba(45, 212, 191, 0.35)",
        "glow-threat": "0 0 24px -4px rgba(239, 68, 68, 0.35)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(45,212,191,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(45,212,191,0.06) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
    },
  },
  plugins: [],
};
