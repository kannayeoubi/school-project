import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        stone: "rgb(var(--stone) / <alpha-value>)",
        clay: {
          DEFAULT: "rgb(var(--clay) / <alpha-value>)",
          dark: "rgb(var(--clay-dark) / <alpha-value>)",
        },
        line: "rgb(var(--line) / <alpha-value>)",
        sand: "rgb(var(--sand) / <alpha-value>)",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: { sm: "8px", DEFAULT: "12px", md: "16px", lg: "22px", xl: "28px", "2xl": "32px", "3xl": "40px" },
      maxWidth: { page: "1240px" },
      letterSpacing: { tightish: "-0.012em" },
      boxShadow: {
        glass: "0 28px 70px -30px rgb(var(--shadow) / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.55)",
        neu: "10px 10px 26px rgb(var(--shadow) / 0.10), -10px -10px 26px rgb(255 255 255 / 0.55)",
        "neu-inset": "inset 5px 5px 14px rgb(var(--shadow) / 0.08), inset -5px -5px 14px rgb(255 255 255 / 0.5)",
      },
    },
  },
  plugins: [animate],
};
export default config;

