import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // carbon void — near-black, neutral with a faint cool undertone
        void: {
          950: "#08080a",
          900: "#0d0d11",
          800: "#14141a",
          700: "#1d1d26",
          600: "#2a2a37",
          500: "#3a3a4a",
        },
        // mars / tesla red — the signature accent (primary)
        flux: {
          600: "#b91c1c",
          500: "#ef3b2e",
          400: "#ff6f5e",
        },
        // orbital steel-blue — secondary, space / engineering
        iris: {
          600: "#2563eb",
          500: "#5b8def",
          400: "#93b4ff",
        },
        // titanium amber — value, capital, highlights
        gold: {
          600: "#c2872b",
          500: "#d9a441",
          400: "#f0c46a",
          300: "#f6dca0",
          200: "#fbeccd",
        },
        // ignition ember — urgency, risk, warning
        plasm: {
          600: "#c2410c",
          500: "#f97316",
          400: "#fdaa5e",
        },
        // titanium silver — neutral structural metal
        steel: {
          500: "#9aa0b4",
          400: "#c2c6d4",
        },
        ink: {
          50: "#f6f6f8",
          100: "#e8e8ee",
          300: "#adadbe",
          500: "#71717f",
        },
      },
      fontFamily: {
        display: ['"Fraunces"', "ui-serif", "Georgia", "serif"],
        serif: ['"Newsreader"', "ui-serif", "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        zh: ['"Noto Serif SC"', "serif"],
        zhsans: ['"Noto Sans SC"', "sans-serif"],
      },
      boxShadow: {
        panel: "inset 0 1px 0 rgba(239,59,46,0.07), 0 24px 64px -30px rgba(0,0,0,0.95)",
        glow: "0 0 48px -10px rgba(239,59,46,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
