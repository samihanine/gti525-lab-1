import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import racineRouter from "./routers/racine.js";
import authRouter from "./routers/auth.js";
import compteursRouter from "./routers/compteurs.js";
import pistesRouter from "./routers/pistes.js";
import poiRouter from "./routers/poi.js";
import assistantRouter from "./routers/assistant.js";

/**
 * Application Express de la dorsale MTL Vélo, séparée du démarrage
 * (server/index.js) pour être testable avec supertest sans ouvrir de port.
 * Sert la frontale construite (dist/) et l'API REST sous /gti525/v1.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, "..", "dist");

const app = express();

// Corps JSON des requêtes d'écriture (authentification, points d'intérêt).
// Taille bornée : un corps de plusieurs mégaoctets n'a aucune raison d'être ici.
app.use(express.json({ limit: "64kb" }));

// API REST (architecture en tiers du cours 8 : routeurs → contrôleurs → modèles).
app.use("/gti525/v1", racineRouter);
app.use("/gti525/v1", authRouter);
app.use("/gti525/v1", compteursRouter);
app.use("/gti525/v1", pistesRouter);
app.use("/gti525/v1", poiRouter);
app.use("/gti525/v1", assistantRouter);

// Toute autre URL sous /gti525 est une ressource API inconnue : 404 JSON,
// jamais le index.html du retour SPA.
app.use("/gti525", (req, res) => {
  res.status(404).json({ erreur: "Ressource introuvable." });
});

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

// Gestionnaire d'erreurs final (T4.4, pénalité P7) : le détail complet est
// journalisé côté serveur, le client ne reçoit qu'un statut 500 et un objet
// { erreur } générique — jamais de stack trace ni de message interne.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Corps JSON illisible ou trop volumineux : c'est une faute du client, pas
  // une panne du serveur — 400 explicite plutôt qu'un 500 trompeur.
  if (err.type === "entity.parse.failed" || err.type === "entity.too.large") {
    return res.status(400).json({ erreur: "Corps de requête JSON invalide ou trop volumineux." });
  }
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  res.status(500).json({ erreur: "Erreur interne du serveur." });
});

export default app;
