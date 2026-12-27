import { defineConfig } from "vite";

// Static site. The AnomaPay SDK (with WASM bindings) is lazy-loaded via
// dynamic import in src/sdk.js, so it lands in its own chunk.
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
  preview: { port: 4173 },
});
