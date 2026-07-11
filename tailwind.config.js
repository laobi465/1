/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        "bg-deep": "#0d0221",
        "bg-panel": "#1a0b2e",
        "bg-card": "#2d1b3d",
        "bg-card-hi": "#3d2a52",
        "neon-pink": "#ff2a6d",
        "neon-cyan": "#05d9e8",
        "neon-yellow": "#f9f871",
        "neon-green": "#00ff9f",
        "neon-purple": "#b537f2",
        "pixel-gray": "#2d1b3d",
        "pixel-dark": "#0d0221",
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', "monospace"],
        terminal: ['"VT323"', "monospace"],
      },
      boxShadow: {
        "pixel": "4px 4px 0 0 rgba(0,0,0,0.5)",
        "pixel-sm": "2px 2px 0 0 rgba(0,0,0,0.5)",
        "neon-pink": "0 0 10px #ff2a6d, 0 0 20px rgba(255,42,109,0.5)",
        "neon-cyan": "0 0 10px #05d9e8, 0 0 20px rgba(5,217,232,0.5)",
        "neon-green": "0 0 10px #00ff9f, 0 0 20px rgba(0,255,159,0.5)",
        "neon-yellow": "0 0 10px #f9f871, 0 0 20px rgba(249,248,113,0.5)",
        "inset-pixel": "inset 2px 2px 0 0 rgba(255,255,255,0.15), inset -2px -2px 0 0 rgba(0,0,0,0.4)",
      },
      animation: {
        "flicker": "flicker 3s infinite",
        "scan": "scan 8s linear infinite",
        "glow-pulse": "glowPulse 1.5s ease-in-out infinite",
        "pop-in": "popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "shake": "shake 0.4s ease-in-out",
        "float-slow": "floatSlow 6s ease-in-out infinite",
        "blink": "blink 1s step-end infinite",
        "match-bounce": "matchBounce 0.5s ease-in-out",
        "drift": "drift 30s linear infinite",
      },
      keyframes: {
        flicker: {
          "0%, 100%": { opacity: "1" },
          "92%": { opacity: "1" },
          "93%": { opacity: "0.85" },
          "94%": { opacity: "1" },
          "96%": { opacity: "0.9" },
          "97%": { opacity: "1" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        glowPulse: {
          "0%, 100%": { filter: "drop-shadow(0 0 4px currentColor)" },
          "50%": { filter: "drop-shadow(0 0 12px currentColor)" },
        },
        popIn: {
          "0%": { transform: "scale(0)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-4px)" },
          "75%": { transform: "translateX(4px)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        matchBounce: {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.18)" },
          "100%": { transform: "scale(1)" },
        },
        drift: {
          "0%": { transform: "translateY(0) translateX(0)" },
          "100%": { transform: "translateY(-100vh) translateX(20px)" },
        },
      },
    },
  },
  plugins: [],
};
