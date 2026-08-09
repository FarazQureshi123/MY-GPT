import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxying /api so the browser sends requests to our own origin,
// which keeps cookie-based auth simple during local development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
        withCredentials: true,
      },
      "/socket.io": {
        target: "http://localhost:3000",
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
