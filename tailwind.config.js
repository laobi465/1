/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.5rem", lg: "2rem" },
    },
    extend: {
      colors: {
        // 企业级权威配色:深海蓝 + 钢蓝 + 金标
        brand: {
          50: "#EEF4FB",
          100: "#D6E4F2",
          200: "#AEC8E5",
          300: "#7BA4D2",
          400: "#4A7FB8",
          500: "#1E5AA8", // 钢蓝 主行动色
          600: "#174A8C",
          700: "#0E3A70",
          800: "#0B2A4A", // 深海蓝 权威
          900: "#081F38",
          950: "#051426",
        },
        gold: {
          50: "#FBF6E9",
          100: "#F5E9C6",
          200: "#E9D38B",
          300: "#DDB851",
          400: "#C8A24B", // 金标 品质/排名
          500: "#B08838",
          600: "#8C6929",
          700: "#694D1F",
        },
        ink: {
          50: "#F7F9FC",
          100: "#EEF2F7",
          200: "#DCE3EC",
          300: "#C2CCDA",
          400: "#8A95A6",
          500: "#5A6473",
          600: "#3D4654",
          700: "#272E3A",
          800: "#1A1F28",
          900: "#0E1218",
        },
        canvas: "#F5F7FA", // 页面背景
        panel: "#FFFFFF", // 卡片
        success: "#1F8A4C",
        warning: "#C77700",
        danger: "#B42318",
        info: "#1E5AA8",
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', "Georgia", "serif"], // 标题 衬线显权威
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"], // 正文
        mono: ['"JetBrains Mono"', "Menlo", "monospace"], // 数字/代码
      },
      fontSize: {
        // 企业级字号阶梯
        xxs: ["12px", { lineHeight: "18px" }],
        xs: ["13px", { lineHeight: "20px" }],
        sm: ["14px", { lineHeight: "22px" }],
        base: ["15px", { lineHeight: "24px" }],
        md: ["16px", { lineHeight: "26px" }],
        lg: ["18px", { lineHeight: "28px" }],
        xl: ["20px", { lineHeight: "30px" }],
        "2xl": ["24px", { lineHeight: "32px" }],
        "3xl": ["32px", { lineHeight: "40px" }],
        "4xl": ["40px", { lineHeight: "48px" }],
      },
      borderRadius: {
        // 克制圆角
        DEFAULT: "4px",
        md: "6px",
        lg: "8px",
      },
      boxShadow: {
        // 极简阴影,无光晕
        card: "0 1px 2px 0 rgba(11,42,74,0.06), 0 1px 3px 0 rgba(11,42,74,0.04)",
        "card-hover": "0 2px 8px 0 rgba(11,42,74,0.10), 0 1px 3px 0 rgba(11,42,74,0.06)",
        bar: "inset 3px 0 0 0 var(--tw-shadow-color)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-up": "slideUp 0.25s ease-out",
        "scale-in": "scaleIn 0.15s ease-out",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { opacity: "0", transform: "translateY(6px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        scaleIn: { "0%": { opacity: "0", transform: "scale(0.97)" }, "100%": { opacity: "1", transform: "scale(1)" } },
      },
    },
  },
  plugins: [],
};
