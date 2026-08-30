import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        grid: {
          DEFAULT: "#0D1117",
          panel: "#151A22",
          raised: "#1F2630",
          hover: "#252D39",
          line: "#2C3542",
          glow: "#394454",
        },
        mist: {
          DEFAULT: "#E4E7EC",
          dim: "#98A3B2",
          faint: "#657081",
        },
        signal: {
          DEFAULT: "#F4C430",
          dim: "#C79E1F",
          bright: "#FFD95A",
          50: "#FBF2D8",
        },
        live: {
          DEFAULT: "#E5484D",
          dim: "#B8383C",
          bright: "#FF6B70",
          50: "#FBE2E3",
        },
        online: {
          DEFAULT: "#3DD68C",
          dim: "#2BA86D",
          bright: "#5FE8A5",
          50: "#DFF7EA",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 2px rgba(0,0,0,0.4), 0 8px 24px -12px rgba(0,0,0,0.6)",
        lift: "0 4px 12px rgba(0,0,0,0.45), 0 24px 48px -20px rgba(0,0,0,0.7)",
        "glow-signal": "0 0 0 1px rgba(244,196,48,0.35), 0 0 28px -6px rgba(244,196,48,0.45)",
        "glow-live": "0 0 0 1px rgba(229,72,77,0.4), 0 0 32px -6px rgba(229,72,77,0.5)",
        "glow-online": "0 0 0 1px rgba(61,214,140,0.35), 0 0 28px -6px rgba(61,214,140,0.4)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "slide-in-left": {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        sweep: {
          "0%": { transform: "translateX(-160%) skewX(-20deg)" },
          "100%": { transform: "translateX(220%) skewX(-20deg)" },
        },
        "pulse-live": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(0.86)" },
        },
        "glow-breathe": {
          "0%, 100%": { boxShadow: "0 0 0 1px rgba(229,72,77,0.35), 0 0 24px -8px rgba(229,72,77,0.4)" },
          "50%": { boxShadow: "0 0 0 1px rgba(229,72,77,0.6), 0 0 44px -6px rgba(229,72,77,0.65)" },
        },
        blink: {
          "0%, 45%": { opacity: "1" },
          "50%, 95%": { opacity: "0.25" },
        },
        "bar-rise": {
          from: { transform: "scaleY(0)" },
          to: { transform: "scaleY(1)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(16px) scale(0.96)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in": "fade-in 0.4s ease-out both",
        "scale-in": "scale-in 0.25s cubic-bezier(0.16,1,0.3,1) both",
        "slide-in-left": "slide-in-left 0.25s cubic-bezier(0.16,1,0.3,1) both",
        shimmer: "shimmer 1.6s infinite",
        "pulse-live": "pulse-live 1.6s ease-in-out infinite",
        "glow-breathe": "glow-breathe 2.4s ease-in-out infinite",
        blink: "blink 1s step-end infinite",
        "bar-rise": "bar-rise 0.7s cubic-bezier(0.16,1,0.3,1) both",
        marquee: "marquee 32s linear infinite",
        "spin-slow": "spin-slow 1s linear infinite",
        "toast-in": "toast-in 0.3s cubic-bezier(0.16,1,0.3,1) both",
      },
    },
  },
  plugins: [],
};
export default config;
