import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#0b1220",
          700: "#1f2a44",
          500: "#64748b",
        },
        accent: {
          500: "#10b981",
          600: "#059669",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
