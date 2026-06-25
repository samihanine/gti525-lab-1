import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import compteursRouter from "./routers/compteurs.js";
import pistesRouter from "./routers/pistes.js";
import poiRouter from "./routers/poi.js";

/**
 * Dorsale MTL Vélo (phase 2).
 * Sert la frontale construite (dist/) sur http://localhost:8080/ (T4.1) et
 * l'API REST sous /gti525/v1 (T4.2-T4.3).
 * En développement, la frontale est servie par Vite (bun run dev) qui
 * proxifie /gti525 vers ce serveur : même origine, pas de CORS.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, "..", "dist");
const PORT = Number(process.env.PORT || 8080);

const app = express();

// API REST (architecture en tiers du cours 8 : routeurs → contrôleurs → modèles).
app.use("/gti525/v1", compteursRouter);
app.use("/gti525/v1", pistesRouter);
app.use("/gti525/v1", poiRouter);

// Frontale statique (résultat de « vite build »).
app.use(express.static(DIST));

// Retour SPA : toute route inconnue renvoie index.html (routage React côté
// client). Middleware final plutôt que app.get("*") — la syntaxe « * » n'est
// plus acceptée par le routeur d'Express 5.
app.use((req, res) => {
  const index = path.join(DIST, "index.html");
  if (existsSync(index)) return res.sendFile(index);
  res
    .status(503)
    .type("text/plain; charset=utf-8")
    .send("Frontale non construite : exécutez « bun run build » puis relancez le serveur.");
});

app.listen(PORT, () => {
  console.log(`MTL Vélo — serveur démarré sur http://localhost:${PORT}/`);
});
