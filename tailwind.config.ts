import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        grid: {
          DEFAULT: "#10141B",
          panel: "#171C24",
          raised: "#1F2630",
          line: "#2C3542",
        },
        mist: {
          DEFAULT: "#E4E7EC",
          dim: "#8B96A5",
          faint: "#5A6472",
        },
        signal: {
          DEFAULT: "#F4C430",
          dim: "#C79E1F",
          50: "#FBF2D8",
        },
        live: {
          DEFAULT: "#E5484D",
          dim: "#B8383C",
          50: "#FBE2E3",
        },
        online: {
          DEFAULT: "#3DD68C",
          dim: "#2BA86D",
          50: "#DFF7EA",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
