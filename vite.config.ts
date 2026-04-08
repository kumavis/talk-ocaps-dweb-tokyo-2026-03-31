import { defineConfig } from "vite";

export default defineConfig({
  // Set this to your repo name for GitHub Pages deployment.
  // e.g. if your repo URL is github.com/you/talk-ocaps-dweb, use "/talk-ocaps-dweb/"
  base: "/talk-ocaps-dweb-tokyo-2026-03-31/",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
