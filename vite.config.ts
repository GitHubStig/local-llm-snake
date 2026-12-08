import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

import { fmServe } from "./dev/fm-serve.ts";

// Ollama needs no proxy: it answers cross-origin requests from localhost.
// `fm serve` does not, so it is proxied (dev/fm-serve.ts).
export default defineConfig({
  plugins: [vue(), tailwindcss(), fmServe()],
  // A fixed port of the project's own. On a shared default (5173), projects
  // swap addresses and share browser storage: localStorage, cookies and
  // service workers are kept per host and port. strictPort fails rather than
  // moving to another port when this one is taken.
  server: { port: 5175, strictPort: true },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
