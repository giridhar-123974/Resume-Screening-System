import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        surface: "var(--surface)",
        primary: {
          DEFAULT: "#16a34a", // green-600
          light: "#4ade80",   // green-400
        },
        secondary: {
          DEFAULT: "#0d9488", // teal-600
          light: "#2dd4bf",   // teal-400
        },
        accent: {
          DEFAULT: "#059669", // emerald-600
          light: "#34d399",   // emerald-400
        },
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        border: "var(--border-color)",
      },
      boxShadow: {
        input:
          "0px 2px 3px -1px rgba(0,0,0,0.1), 0px 1px 0px 0px rgba(25,28,33,0.02), 0px 0px 0px 1px rgba(25,28,33,0.08)",
        premium: "0 10px 40px -10px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
