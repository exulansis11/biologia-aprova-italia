import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { printableSchedule } from "./scripts/publicar-cronograma.mjs";
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/three/")) return "three";
        },
      },
    },
  },
  plugins: [
    react(),
    printableSchedule,
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Biologia Aprova Itália",
        short_name: "Biologia",
        description: "Estudo de Biologia para o semestre filtro",
        lang: "pt-BR",
        start_url: "./",
        scope: "./",
        display: "standalone",
        theme_color: "#0E1618",
        background_color: "#0E1618",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icons/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        globIgnores: ["**/imagens/**"],
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin, request }) =>
              sameOrigin &&
              request.destination === "image" &&
              url.pathname.includes("/imagens/"),
            handler: "CacheFirst",
            options: {
              cacheName: "imagens-curso",
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
        maximumFileSizeToCacheInBytes: 5000000,
      },
    }),
  ],
});
