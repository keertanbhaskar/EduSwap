import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In production (Vercel), VITE_API_URL is set to your Render backend URL
// e.g. https://eduswap-server.onrender.com
// In development it falls back to localhost:5000 via the proxy below
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    // Expose build mode to the app if needed
    __APP_MODE__: JSON.stringify(mode),
  },
  server: {
    host: true,
    port: 5173,
    // Dev proxy – routes /api calls to local backend
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/socket.io": {
        target: "http://localhost:5000",
        ws: true,
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,   // keep bundle small in production
  },
}));
