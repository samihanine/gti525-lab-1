import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // En développement, l'API dorsale (server/index.js) tourne sur 8080 :
    // le proxy garde la même origine que la production (T4.1, pas de CORS).
    proxy: {
      "/gti525": "http://localhost:8080",
    },
  },
});
