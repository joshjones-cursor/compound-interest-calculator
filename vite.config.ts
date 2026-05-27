import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `base` is set for GitHub Pages project sites. Override at build time with
// `BASE_PATH=/your-repo/ npm run build` if the repo name changes.
const base = process.env.BASE_PATH ?? "/compound-interest-calculator/";

export default defineConfig({
  plugins: [react()],
  base,
  test: {
    environment: "jsdom",
    globals: true,
  },
});
