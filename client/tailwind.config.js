/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Premium Brand Palette (from design reference)
        sage: {
          DEFAULT: "#9CAF88",
          50: "#F4F6F2",
          100: "#E8EDE3",
          200: "#D1DBC7",
          300: "#BAC9AB",
          400: "#A3B78F",
          500: "#9CAF88",
          600: "#7D8C6D",
          700: "#5E6951",
          800: "#3F4636",
          900: "#20231B",
        },
        offwhite: {
          DEFAULT: "#F7F5EF",
          50: "#FFFFFF",
          100: "#FEFDFB",
          200: "#F7F5EF",
        },
        tomato: {
          DEFAULT: "#E8412C",
          50: "#FDF3F2",
          100: "#FCE7E4",
          200: "#F8CFCA",
          300: "#F4B7AF",
          400: "#F09F95",
          500: "#E8412C",
          600: "#C82E19",
          700: "#9A2313",
          800: "#6C190D",
          900: "#3E0E07",
        },
        ink: {
          DEFAULT: "#1F2A1C",
          50: "#E8EBE7",
          100: "#D1D6CF",
          200: "#A3AE9F",
          300: "#75856F",
          400: "#475D3F",
          500: "#1F2A1C",
          600: "#192216",
          700: "#131911",
          800: "#0C110B",
          900: "#060806",
        },
        // Legacy support (will be phased out)
        paper: "#F7F5EF",
        brand: {
          50: "#F4F6F2",
          500: "#9CAF88",
          600: "#7D8C6D",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },
      fontSize: {
        "display-lg": ["4.5rem", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "700" }],
        "display-md": ["3.5rem", { lineHeight: "1.15", letterSpacing: "-0.02em", fontWeight: "700" }],
        "display-sm": ["2.5rem", { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "600" }],
        "headline-lg": ["2rem", { lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: "600" }],
        "headline-md": ["1.5rem", { lineHeight: "1.4", letterSpacing: "-0.005em", fontWeight: "600" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6", fontWeight: "400" }],
        "label-sm": ["0.75rem", { lineHeight: "1.5", letterSpacing: "0.08em", fontWeight: "600" }],
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.5rem",
        "4xl": "2rem",
        pill: "9999px",
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 42, 28, 0.08)",
        "glass-lg": "0 12px 48px 0 rgba(31, 42, 28, 0.12)",
        float: "0 4px 16px 0 rgba(31, 42, 28, 0.06)",
        glow: "0 0 24px rgba(232, 65, 44, 0.3)",
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease-out",
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-in": "slideIn 0.4s ease-out",
        float: "float 3s ease-in-out infinite",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
      backgroundImage: {
        "gradient-sage": "linear-gradient(135deg, #9CAF88 0%, #7D8C6D 100%)",
        "gradient-tomato": "linear-gradient(135deg, #E8412C 0%, #C82E19 100%)",
        "gradient-glass": "linear-gradient(135deg, rgba(247, 245, 239, 0.8) 0%, rgba(247, 245, 239, 0.4) 100%)",
        "duotone-sage": "linear-gradient(135deg, rgba(156, 175, 136, 0.7) 0%, rgba(125, 140, 109, 0.9) 100%)",
      },
    },
  },
  plugins: [],
};
