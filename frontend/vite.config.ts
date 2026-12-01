// Vite runs this file in Node; declared here so `tsc` passes without @types/node.
declare const process: { env: Record<string, string | undefined> };
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const target = process.env.VITE_PROXY_TARGET ?? "http://localhost:8000";
// "/" for a custom domain; "/repo-name/" when served from https://user.github.io/repo-name/
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "My Cookbook",
        short_name: "Cookbook",
        description: "Recipes I've cooked, with notes on what to tweak next time.",
        theme_color: "#bf3f2b",
        background_color: "#f7f1e5",
        display: "standalone",
        start_url: base,
        scope: base,
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: { navigateFallbackDenylist: [/^\/api/] },
    }),
  ],
  server: { host: true, port: 5173, proxy: { "/api": target } },
});
