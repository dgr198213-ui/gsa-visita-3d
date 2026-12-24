import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
          gsap: ["gsap"],
          icons: ["lucide-react"],
        },
      },
    },
  },
  // GitHub Pages serves this project from /gsa-visita-3d/.
  // Keep the root path for the local Vite development server.
  base: command === "build" ? "/gsa-visita-3d/" : "/",
}));
