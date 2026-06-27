import app from "./app.js";

/** Point d'entrée du serveur : l'application elle-même vit dans app.js. */
const PORT = Number(process.env.PORT || 8080);

app.listen(PORT, () => {
  console.log(`MTL Vélo — serveur démarré sur http://localhost:${PORT}/`);
});
