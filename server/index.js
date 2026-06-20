import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";

/**
 * Dorsale MTL Vélo (phase 2).
 * Sert la frontale construite (dist/) sur http://localhost:8080/ (T4.1) et,
 * dans les commits suivants, l'API REST sous /gti525/v1.
 * En développement, la frontale est servie par Vite (bun run dev) qui
 * proxifie /gti525 vers ce serveur : même origine, pas de CORS.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, "..", "dist");
const PORT = Number(process.env.PORT || 8080);

const app = express();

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
