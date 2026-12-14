import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "demo",
  base: "/react-scrub-chart/",
  plugins: [react()],
  build: { outDir: "../demo-dist", emptyOutDir: true },
});
