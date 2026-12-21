import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
    },
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        body: ['"Cormorant Garamond"', "Georgia", "serif"],
        handwriting: ['"Playwrite VN"', '"Cormorant Garamond"', "cursive"],
        sans: ['"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
        spring: "cubic-bezier(0.34, 1.4, 0.64, 1)",
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        paper: {
          DEFAULT: "#f6efe2",
          tray: "#ece2cf",
          card: "#f8f2e7",
          vinyl: "#f2e8d6",
          polaroid: "#fdfbf7",
        },
        ink: {
          DEFAULT: "#251b17",
          soft: "#5a4a41",
          muted: "#8a786b",
        },
        crimson: {
          DEFAULT: "#9a2738",
          deep: "#781b29",
        },
        gold: {
          DEFAULT: "#c19754",
          strong: "#b1833b",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      animation: {
        "botanical-sway": "botanical-sway 8s ease-in-out infinite",
      },
      keyframes: {
        "botanical-sway": {
          "0%, 100%": { transform: "translateX(-50%) rotate(-3deg)" },
          "50%": { transform: "translateX(-50%) rotate(1.2deg)" },
        },
      },
      screens: {
        xs: "320px",
        ...defaultTheme.screens,
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
