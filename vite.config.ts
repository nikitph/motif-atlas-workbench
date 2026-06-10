import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"

// /api/deepseek is proxied to the DeepSeek API in dev so the browser
// never hits CORS. The service layer targets this path by default and can
// be pointed at a real backend later without touching call sites.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api/deepseek": {
        target: "https://api.deepseek.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/deepseek/, ""),
      },
    },
  },
})
