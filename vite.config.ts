import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

import { fmServe } from "./dev/fm-serve.ts";

// Ollama needs no proxy: it answers cross-origin requests from localhost.
// `fm serve` does not, so it is proxied (dev/fm-serve.ts).
export default defineConfig({
  plugins: [vue(), tailwindcss(), fmServe()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
