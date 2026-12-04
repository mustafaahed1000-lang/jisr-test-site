import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL("./client", import.meta.url));

export default defineConfig({
  root,
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.join(root, "src"),
      "@shared": path.resolve(root, "../shared"),
    },
  },
  build: {
    outDir: path.resolve(root, "../dist/client"),
    emptyOutDir: true,
    sourcemap: false,
  },
});
