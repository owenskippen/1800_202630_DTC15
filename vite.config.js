import { defineConfig } from "vite";
import { resolve } from "path";

// Vite settings for the dev server (npm run dev) and the production build (npm run build)
export default defineConfig({
  server: {
    // During development, send any request starting with /api (link scans and breach checks)
    // to our Express server on port 3000, so the pages can just call fetch("/api/...")
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },

  build: {
    rollupOptions: {
      // Every page has to be listed here so "npm run build" includes it.
      // A page missing from this list is left out of the live site (it shows "not found").
      input: {
        index: resolve(__dirname, "index.html"),
        login: resolve(__dirname, "login.html"),
        main: resolve(__dirname, "main.html"),
        scanner: resolve(__dirname, "scanner.html"),
        report: resolve(__dirname, "report.html"),
        alerts: resolve(__dirname, "alerts.html"),
        tips: resolve(__dirname, "tips.html"),
        history: resolve(__dirname, "history.html"),
        breaches: resolve(__dirname, "breaches.html"),
        profile: resolve(__dirname, "profile.html"),
        guide: resolve(__dirname, "how-to-use.html"),
      },
    },
  },
});
