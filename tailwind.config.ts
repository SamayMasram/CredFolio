import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)"],
        display: ["var(--font-display)"],
      },
      colors: {
        paper: "var(--color-paper)",
        surface: "var(--color-surface)",
        well: "var(--color-well)",
        rule: "var(--color-rule)",
        "field-edge": "var(--color-field-edge)",
        "qr-bg": "var(--color-qr-bg)",
        scrim: "var(--color-scrim)",
        ink: "var(--color-ink)",
        "ink-2": "var(--color-ink-2)",
        muted: "var(--color-muted)",
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
          soft: "var(--color-accent-soft)",
          ink: "var(--color-accent-ink)",
          ring: "var(--color-accent-ring)",
        },
        danger: {
          DEFAULT: "var(--color-error)",
          soft: "var(--color-error-soft)",
          border: "var(--color-error-border)",
        },
        warning: {
          DEFAULT: "var(--color-warning)",
          soft: "var(--color-warning-soft)",
          border: "var(--color-warning-border)",
        },
        info: {
          DEFAULT: "var(--color-info)",
          soft: "var(--color-info-soft)",
          border: "var(--color-info-border)",
        },
        dark: {
          bg: "var(--color-dark-bg)",
          surface: "var(--color-dark-surface)",
          rule: "var(--color-dark-rule)",
          ink: "var(--color-dark-ink)",
          muted: "var(--color-dark-muted)",
        },
      },
      borderRadius: {
        control: "var(--radius-control)",
        card: "var(--radius-card)",
        panel: "var(--radius-panel)",
      },
      boxShadow: {
        raised: "var(--shadow-raised)",
        modal: "var(--shadow-modal)",
      },
    },
  },
  plugins: [],
};
export default config;
