/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-nunito)",
          "'Nunito'",
          "ui-rounded",
          "'SF Pro Rounded'",
          "system-ui",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "monospace"],
        chalk: ["var(--font-chalk)", "cursive", "sans-serif"],
      },
      colors: {
        background: "#f7f4ef",
        surface: "#ffffff",
        "surface-subtle": "#f2efe9",
        "surface-card": "#ffffff",
        "surface-border": "rgba(28, 27, 24, 0.1)",
        ink: {
          DEFAULT: "#1c1b18",
          muted: "#6e6a61",
        },
        terracotta: {
          DEFAULT: "#d95338",
          hover: "#c4452b",
        },
        sage: {
          DEFAULT: "#7d947e",
          dark: "#486149",
          soft: "#eef3ee",
        },
        warmgold: {
          DEFAULT: "#f59e0b",
          soft: "#fef3c7",
          bright: "#fde047",
        },
      },
      boxShadow: {
        "editorial-card": "0 4px 16px rgba(28, 27, 24, 0.05)",
        "editorial-nav": "0 6px 20px rgba(28, 27, 24, 0.05)",
        "terracotta-glow": "0 4px 14px rgba(217, 83, 56, 0.25)",
      },
      animation: {
        shimmer: "shimmer 2.5s linear infinite",
        "pulse-glow": "pulseGlow 2.5s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        "spin-slow": "spin 14s linear infinite",
      },
      keyframes: {
        shimmer: {
          from: { backgroundPosition: "0 0" },
          to: { backgroundPosition: "-200% 0" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.65", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.03)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};
