import { appendFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Journalisation applicative (T6.5 : « journalisation simple sans données
 * personnelles »). Une ligne JSON par événement, dans `server/logs/` — dossier
 * exclu du dépôt : ce sont des traces d'exploitation, pas du code.
 *
 * Règle tenue partout : on journalise des MESURES, jamais des contenus.
 * Ni question de l'utilisateur, ni courriel, ni adresse IP, ni jeton — un
 * journal qui les contiendrait deviendrait lui-même une donnée à protéger.
 */
const DOSSIER = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "logs",
);
const FICHIER = path.join(DOSSIER, "application.log");

mkdirSync(DOSSIER, { recursive: true });

export function journaliser(evenement, mesures = {}) {
  const ligne = JSON.stringify({
    horodatage: new Date().toISOString(),
    evenement,
    ...mesures,
  });

  // Une écriture ratée (disque plein, permissions) ne doit jamais faire échouer
  // la requête de l'utilisateur : le journal est une trace, pas une garantie.
  try {
    appendFileSync(FICHIER, `${ligne}\n`);
  } catch (erreur) {
    console.error("Journalisation impossible :", erreur.message);
  }
}
