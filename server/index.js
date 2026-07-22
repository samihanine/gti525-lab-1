import { config } from "./config.js";
import app from "./app.js";

/** Point d'entrée du serveur : l'application elle-même vit dans app.js. */
app.listen(config.port, () => {
  console.log(`MTL Vélo — serveur démarré sur http://localhost:${config.port}/`);
});
