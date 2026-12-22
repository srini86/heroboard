import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { viteSingleFile } from "vite-plugin-singlefile";
import { fileURLToPath } from "node:url";

// "demo" mode builds one self-contained HTML file with sample data and no database.
export default defineConfig(({ mode }) => {
  const demo = mode === "demo";
  const store = demo ? "./src/store.demo.js" : "./src/store.supabase.js";
  return {
    base: demo ? "./" : "/heroboard/",
    resolve: { alias: { "@store": fileURLToPath(new URL(store, import.meta.url)) } },
    build: { outDir: demo ? "dist-demo" : "dist" },
    publicDir: demo ? false : "public",
    plugins: [
      react(),
      demo
        ? viteSingleFile()
        : VitePWA({
            registerType: "autoUpdate",
            manifest: {
              name: "HeroBoard",
              short_name: "HeroBoard",
              description: "Family behaviour & reward system",
              theme_color: "#1a1a2e",
              background_color: "#f8f4ff",
              display: "standalone",
              orientation: "portrait",
              icons: [192, 512].map((s) => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
            },
          }),
    ],
  };
});
