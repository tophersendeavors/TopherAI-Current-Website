import { defineConfig } from "vite";
import { resolve } from "node:path";

const webhookPath = "/webhook/video-ambassador-nuance-token";
const webhookHost = "https://topherai.app.n8n.cloud";

export default defineConfig(({ mode }) => ({
  root: process.cwd(),
  base: "./",
  define: {
    "import.meta.env.VITE_NUANCE_TOKEN_ENDPOINT": JSON.stringify(
      process.env.VITE_NUANCE_TOKEN_ENDPOINT || (mode === "development" ? "/api/nuance-token" : `${webhookHost}${webhookPath}`),
    ),
  },
  server: {
    host: "127.0.0.1",
    proxy: {
      "/api/nuance-token": {
        target: webhookHost,
        changeOrigin: true,
        rewrite: () => webhookPath,
      },
    },
  },
  build: {
    outDir: resolve(process.cwd(), "dist/video-ambassador-prototype"),
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(process.cwd(), "video-ambassador-prototype.html"),
    },
  },
}));
