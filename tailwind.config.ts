import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F5EDE8",
        blush: "#E8D5D1",
        card: "#FFFAF6",
        rosewood: "#8D6E73",
        ink: "#584347",
        muted: "#927B7C",
        line: "#E9DEDA",
        petal: "#D9B4B9",
        gold: "#C3A47E",
        sage: "#9BA88F",
      },
      fontFamily: {
        sans: ["var(--font-cairo)", "Cairo", "Segoe UI", "sans-serif"],
        display: [
          "var(--font-playfair)",
          "Playfair Display",
          "Georgia",
          "serif",
        ],
      },
      boxShadow: {
        soft: "0 18px 50px -24px rgba(88, 67, 71, 0.22)",
        lift: "0 28px 70px -32px rgba(88, 67, 71, 0.32)",
        note: "0 22px 60px -30px rgba(88, 67, 71, 0.28), 0 2px 0 0 rgba(255,255,255,0.6) inset",
        ring: "0 0 0 1px rgba(233, 222, 218, 0.9)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(1.5deg)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) rotate(-2deg)" },
          "50%": { transform: "translate3d(6px,-14px,0) rotate(3deg)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.25", transform: "scale(0.92)" },
          "50%": { opacity: "0.9", transform: "scale(1.08)" },
        },
        bloom: {
          "0%": { opacity: "0", transform: "scale(0.7) rotate(-6deg)" },
          "60%": { opacity: "1", transform: "scale(1.04) rotate(2deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(0deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        drift: "drift 9s ease-in-out infinite",
        twinkle: "twinkle 4s ease-in-out infinite",
        bloom: "bloom 0.9s cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 2.4s linear infinite",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
